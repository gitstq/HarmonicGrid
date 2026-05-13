/**
 * HarmonicGrid - WAV Export
 * Render sequencer output to WAV format using OfflineAudioContext
 */

const WavExport = (() => {
  'use strict';

  const SAMPLE_RATE = 44100;
  const BITS_PER_SAMPLE = 16;
  const NUM_CHANNELS = 1;

  /**
   * Create a simple synthesizer voice for offline rendering
   */
  function createOfflineVoice(offlineCtx, freq, startTime, duration, velocity, waveform) {
    const osc = offlineCtx.createOscillator();
    osc.type = waveform || 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);

    const gainNode = offlineCtx.createGain();
    const peakGain = velocity * 0.25;

    // ADSR envelope
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gainNode.gain.linearRampToValueAtTime(peakGain * 0.7, startTime + 0.12);
    gainNode.gain.setValueAtTime(peakGain * 0.7, startTime + duration - 0.1);
    gainNode.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(gainNode);
    gainNode.connect(offlineCtx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  /**
   * Render the sequencer pattern to an AudioBuffer
   */
  async function renderToBuffer(sequencerData) {
    const bpm = sequencerData.bpm || 120;
    const stepDuration = 60 / bpm / 4; // 16th note duration in seconds
    const totalSteps = sequencerData.steps || 16;
    const totalDuration = totalSteps * stepDuration + 1; // Extra second for release

    // Add some padding
    const totalSamples = Math.ceil(SAMPLE_RATE * totalDuration);

    const offlineCtx = new OfflineAudioContext(NUM_CHANNELS, totalSamples, SAMPLE_RATE);

    // Render each track
    for (let t = 0; t < sequencerData.tracks.length; t++) {
      const track = sequencerData.tracks[t];
      if (track.muted) continue;

      const waveform = track.waveform || 'sawtooth';

      for (let s = 0; s < track.steps.length; s++) {
        const step = track.steps[s];
        if (!step.active) continue;

        const startTime = s * stepDuration;
        const noteDuration = stepDuration * 1.8; // Slightly longer than step for overlap

        if (t === 1 && step.pitchClasses && step.pitchClasses.length > 0) {
          // Chord track
          for (const pc of step.pitchClasses) {
            const midi = pc + (track.octave + 1) * 12;
            const freq = Utils.midiToFreq(midi);
            createOfflineVoice(offlineCtx, freq, startTime, noteDuration, step.velocity / 127 * 0.5, waveform);
          }
        } else {
          const freq = Utils.midiToFreq(step.note);
          createOfflineVoice(offlineCtx, freq, startTime, noteDuration, step.velocity / 127, waveform);
        }
      }
    }

    // Render
    const renderedBuffer = await offlineCtx.startRendering();
    return renderedBuffer;
  }

  /**
   * Encode an AudioBuffer to WAV format
   */
  function audioBufferToWav(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM
    const bitsPerSample = BITS_PER_SAMPLE;

    // Interleave channels
    let interleaved;
    if (numChannels === 1) {
      interleaved = buffer.getChannelData(0);
    } else {
      const channels = [];
      for (let c = 0; c < numChannels; c++) {
        channels.push(buffer.getChannelData(c));
      }
      interleaved = new Float32Array(buffer.length * numChannels);
      for (let i = 0; i < buffer.length; i++) {
        for (let c = 0; c < numChannels; c++) {
          interleaved[i * numChannels + c] = channels[c][i];
        }
      }
    }

    const dataLength = interleaved.length * (bitsPerSample / 8);
    const headerLength = 44;
    const totalLength = headerLength + dataLength;

    const arrayBuffer = new ArrayBuffer(totalLength);
    const view = new DataView(arrayBuffer);

    // RIFF header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, totalLength - 8, true);
    writeString(view, 8, 'WAVE');

    // fmt sub-chunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // Sub-chunk size
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true);
    view.setUint16(32, numChannels * (bitsPerSample / 8), true);
    view.setUint16(34, bitsPerSample, true);

    // data sub-chunk
    writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    // Write audio data
    let offset = 44;
    for (let i = 0; i < interleaved.length; i++) {
      const sample = Math.max(-1, Math.min(1, interleaved[i]));
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
      view.setInt16(offset, intSample, true);
      offset += 2;
    }

    return arrayBuffer;
  }

  /**
   * Write a string into a DataView at a given offset
   */
  function writeString(view, offset, str) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  /**
   * Export sequencer to WAV and trigger download
   */
  async function exportWav(sequencerData, filename = 'harmonicgrid') {
    try {
      // Show rendering status
      const statusEl = document.getElementById('export-status');
      if (statusEl) {
        statusEl.textContent = 'Rendering audio...';
        statusEl.style.display = 'block';
      }

      const buffer = await renderToBuffer(sequencerData);
      const wavBuffer = audioBufferToWav(buffer);

      // Download
      const blob = new Blob([wavBuffer], { type: 'audio/wav' });
      MidiExport.downloadBlob(blob, `${filename}.wav`);

      if (statusEl) {
        statusEl.textContent = 'Export complete!';
        setTimeout(() => { statusEl.style.display = 'none'; }, 2000);
      }
    } catch (err) {
      console.error('WAV export failed:', err);
      const statusEl = document.getElementById('export-status');
      if (statusEl) {
        statusEl.textContent = 'Export failed: ' + err.message;
        statusEl.style.display = 'block';
      }
    }
  }

  return {
    renderToBuffer,
    audioBufferToWav,
    exportWav
  };
})();
