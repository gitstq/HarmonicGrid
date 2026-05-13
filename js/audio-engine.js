/**
 * HarmonicGrid - Audio Engine
 * Web Audio API based synthesizer with ADSR, polyphony, and effects
 */

const AudioEngine = (() => {
  'use strict';

  let ctx = null;
  let masterGain = null;
  let reverbNode = null;
  let reverbGain = null;
  let dryGain = null;
  let analyser = null;
  let compressor = null;

  // Active voices
  const voices = new Map();
  const MAX_VOICES = 16;

  // Default settings
  let settings = {
    waveform: 'sawtooth',
    attack: 0.02,
    decay: 0.1,
    sustain: 0.7,
    release: 0.3,
    masterVolume: 0.7,
    reverbMix: 0.2,
    filterCutoff: 8000,
    filterResonance: 1,
    filterEnabled: false
  };

  /**
   * Initialize the AudioContext (must be called on user gesture)
   */
  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      return ctx;
    }

    ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Create master chain: voices -> filter -> compressor -> dry/wet -> master -> analyser -> destination
    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -24;
    compressor.knee.value = 30;
    compressor.ratio.value = 12;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.25;

    masterGain = ctx.createGain();
    masterGain.gain.value = settings.masterVolume;

    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;

    // Dry/Wet for reverb
    dryGain = ctx.createGain();
    dryGain.gain.value = 1 - settings.reverbMix;

    reverbGain = ctx.createGain();
    reverbGain.gain.value = settings.reverbMix;

    // Create reverb impulse response
    createReverb();

    // Connect: compressor -> dry -> master -> analyser -> dest
    //          compressor -> reverb -> reverbGain -> master
    compressor.connect(dryGain);
    compressor.connect(reverbNode);
    reverbNode.connect(reverbGain);
    dryGain.connect(masterGain);
    reverbGain.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    return ctx;
  }

  /**
   * Generate a reverb impulse response
   */
  function createReverb(duration = 2, decay = 2) {
    if (!ctx) return;

    const sampleRate = ctx.sampleRate;
    const length = sampleRate * duration;
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }

    reverbNode = ctx.createConvolver();
    reverbNode.buffer = impulse;
  }

  /**
   * Get or create AudioContext
   */
  function getContext() {
    if (!ctx) return init();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /**
   * Play a note with given MIDI number, duration, and optional velocity
   */
  function playNote(midi, duration = 0.5, velocity = 0.8, startTime = null) {
    const context = getContext();
    if (!context) return null;

    // Limit polyphony
    if (voices.size >= MAX_VOICES) {
      // Stop the oldest voice
      const oldestKey = voices.keys().next().value;
      stopNote(oldestKey, true);
    }

    const freq = Utils.midiToFreq(midi);
    const now = startTime !== null ? startTime : context.currentTime;
    const voiceId = Utils.uid();

    // Create oscillator
    const osc = context.createOscillator();
    osc.type = settings.waveform;
    osc.frequency.setValueAtTime(freq, now);

    // Create gain for ADSR envelope
    const gainNode = context.createGain();
    const peakGain = velocity * 0.3;

    // ADSR
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(peakGain, now + settings.attack);
    gainNode.gain.linearRampToValueAtTime(peakGain * settings.sustain, now + settings.attack + settings.decay);

    // Optional filter
    let filterNode = null;
    if (settings.filterEnabled) {
      filterNode = context.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.setValueAtTime(settings.filterCutoff, now);
      filterNode.Q.setValueAtTime(settings.filterResonance, now);
      osc.connect(filterNode);
      filterNode.connect(gainNode);
    } else {
      osc.connect(gainNode);
    }

    gainNode.connect(compressor);

    osc.start(now);

    // Schedule release
    const releaseStart = now + duration;
    gainNode.gain.setValueAtTime(peakGain * settings.sustain, releaseStart);
    gainNode.gain.linearRampToValueAtTime(0, releaseStart + settings.release);

    osc.stop(releaseStart + settings.release + 0.05);

    // Clean up after note ends
    osc.onended = () => {
      try {
        osc.disconnect();
        gainNode.disconnect();
        if (filterNode) filterNode.disconnect();
      } catch (e) { /* already disconnected */ }
      voices.delete(voiceId);
    };

    voices.set(voiceId, { osc, gainNode, filterNode, midi });
    return voiceId;
  }

  /**
   * Stop a note immediately or with release
   */
  function stopNote(voiceId, immediate = false) {
    const voice = voices.get(voiceId);
    if (!voice) return;

    const context = getContext();
    if (!context) return;

    const now = context.currentTime;

    if (immediate) {
      voice.gainNode.gain.cancelScheduledValues(now);
      voice.gainNode.gain.setValueAtTime(0, now);
      voice.osc.stop(now + 0.01);
    } else {
      voice.gainNode.gain.cancelScheduledValues(now);
      voice.gainNode.gain.setValueAtTime(voice.gainNode.gain.value, now);
      voice.gainNode.gain.linearRampToValueAtTime(0, now + settings.release);
      voice.osc.stop(now + settings.release + 0.05);
    }

    voices.delete(voiceId);
  }

  /**
   * Play a chord (array of MIDI notes)
   */
  function playChord(midiNotes, duration = 1.0, velocity = 0.7) {
    return midiNotes.map(midi => playNote(midi, duration, velocity));
  }

  /**
   * Stop all active voices
   */
  function stopAll() {
    for (const [id] of voices) {
      stopNote(id, false);
    }
  }

  /**
   * Set master volume (0-1)
   */
  function setMasterVolume(value) {
    settings.masterVolume = Utils.clamp(value, 0, 1);
    if (masterGain) {
      masterGain.gain.setValueAtTime(settings.masterVolume, ctx.currentTime);
    }
  }

  /**
   * Set waveform type
   */
  function setWaveform(type) {
    settings.waveform = type;
  }

  /**
   * Set ADSR parameters
   */
  function setADSR(attack, decay, sustain, release) {
    settings.attack = Math.max(0.001, attack);
    settings.decay = Math.max(0.001, decay);
    settings.sustain = Utils.clamp(sustain, 0, 1);
    settings.release = Math.max(0.01, release);
  }

  /**
   * Set reverb mix (0-1)
   */
  function setReverbMix(value) {
    settings.reverbMix = Utils.clamp(value, 0, 1);
    if (dryGain) dryGain.gain.setValueAtTime(1 - settings.reverbMix, ctx.currentTime);
    if (reverbGain) reverbGain.gain.setValueAtTime(settings.reverbMix, ctx.currentTime);
  }

  /**
   * Set filter parameters
   */
  function setFilter(cutoff, resonance, enabled) {
    settings.filterCutoff = cutoff;
    settings.filterResonance = resonance;
    settings.filterEnabled = enabled;
  }

  /**
   * Get analyser data for visualization
   */
  function getAnalyserData() {
    if (!analyser) return null;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  /**
   * Get waveform data for visualization
   */
  function getWaveformData() {
    if (!analyser) return null;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(dataArray);
    return dataArray;
  }

  /**
   * Get current settings
   */
  function getSettings() {
    return { ...settings };
  }

  /**
   * Check if audio context is initialized
   */
  function isInitialized() {
    return ctx !== null;
  }

  /**
   * Get sample rate
   */
  function getSampleRate() {
    return ctx ? ctx.sampleRate : 44100;
  }

  /**
   * Get the AudioContext reference (for offline rendering)
   */
  function getRawContext() {
    return ctx;
  }

  return {
    init,
    getContext,
    playNote,
    stopNote,
    playChord,
    stopAll,
    setMasterVolume,
    setWaveform,
    setADSR,
    setReverbMix,
    setFilter,
    getAnalyserData,
    getWaveformData,
    getSettings,
    isInitialized,
    getSampleRate,
    getRawContext
  };
})();
