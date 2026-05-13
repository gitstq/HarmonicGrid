/**
 * HarmonicGrid - Step Sequencer
 * 16-step sequencer with 4 tracks, swing, pattern save/load
 */

const Sequencer = (() => {
  'use strict';

  const STEPS = 16;
  const TRACK_NAMES = ['Bass', 'Chord', 'Melody', 'Perc'];
  const TRACK_COLORS = ['#ff6b6b', '#54a0ff', '#feca57', '#10ac84'];
  const TRACK_DEFAULT_WAVEFORMS = ['sawtooth', 'triangle', 'sine', 'square'];
  const TRACK_DEFAULT_OCTAVES = [2, 4, 5, 3];

  // State
  let bpm = 120;
  let swing = 0;
  let isPlaying = false;
  let isRecording = false;
  let currentStep = -1;
  let loopEnabled = true;

  // Pattern data: tracks[trackIndex].steps[stepIndex] = { note: midi, velocity: 0-127, active: bool }
  let tracks = [];
  let patternHistory = []; // For undo
  let currentPatternIndex = 0;

  // Scheduling
  let schedulerTimer = null;
  let nextStepTime = 0;
  let scheduleAheadTime = 0.1; // seconds
  let lookAhead = 25; // ms

  // Callbacks
  let onStepChange = null;
  let onPatternChange = null;

  // Saved patterns
  const savedPatterns = new Map();

  /**
   * Initialize the sequencer
   */
  function init() {
    tracks = [];
    for (let t = 0; t < 4; t++) {
      const track = {
        name: TRACK_NAMES[t],
        color: TRACK_COLORS[t],
        waveform: TRACK_DEFAULT_WAVEFORMS[t],
        octave: TRACK_DEFAULT_OCTAVES[t],
        volume: 0.7,
        muted: false,
        solo: false,
        steps: []
      };

      for (let s = 0; s < STEPS; s++) {
        track.steps.push({
          active: false,
          note: 60, // Middle C by default
          velocity: 100,
          pitchClasses: [] // For chord tracks
        });
      }

      tracks.push(track);
    }

    // Set default bass pattern (simple bass line)
    const bassNotes = [48, 48, 43, 43, 45, 45, 43, 43, 48, 48, 43, 43, 45, 45, 43, 43];
    for (let s = 0; s < STEPS; s++) {
      if (s % 4 === 0 || s % 4 === 3) {
        tracks[0].steps[s].active = true;
        tracks[0].steps[s].note = bassNotes[s];
      }
    }

    // Load saved patterns from localStorage
    loadFromStorage();
  }

  /**
   * Get step duration in seconds
   */
  function getStepDuration() {
    return 60 / bpm / 4; // 16th notes
  }

  /**
   * Get swung step duration
   */
  function getSwingOffset(stepIndex) {
    if (swing === 0) return 0;
    // Apply swing to odd-numbered 8th note pairs (steps 1,2  5,6  9,10  13,14)
    const pairIndex = Math.floor(stepIndex / 2);
    const posInPair = stepIndex % 2;
    if (posInPair === 1) {
      return getStepDuration() * swing * 0.5;
    }
    return 0;
  }

  /**
   * Start playback
   */
  function play() {
    if (isPlaying) return;
    AudioEngine.init();
    isPlaying = true;
    currentStep = -1;
    nextStepTime = AudioEngine.getContext().currentTime + 0.05;
    scheduler();
  }

  /**
   * Stop playback
   */
  function stop() {
    isPlaying = false;
    currentStep = -1;
    if (schedulerTimer) {
      clearTimeout(schedulerTimer);
      schedulerTimer = null;
    }
    AudioEngine.stopAll();
    if (onStepChange) onStepChange(-1);
  }

  /**
   * Toggle playback
   */
  function togglePlay() {
    if (isPlaying) stop();
    else play();
  }

  /**
   * The scheduler - uses lookahead scheduling for precise timing
   */
  function scheduler() {
    if (!isPlaying) return;

    const context = AudioEngine.getContext();
    while (nextStepTime < context.currentTime + scheduleAheadTime) {
      scheduleStep(currentStep + 1, nextStepTime);
      advanceStep();
    }

    schedulerTimer = setTimeout(scheduler, lookAhead);
  }

  /**
   * Advance to next step
   */
  function advanceStep() {
    currentStep++;
    if (currentStep >= STEPS) {
      if (loopEnabled) {
        currentStep = 0;
      } else {
        stop();
        return;
      }
    }

    const swingOff = getSwingOffset(currentStep);
    nextStepTime += getStepDuration() + swingOff;

    // Update UI (throttled to avoid excessive DOM updates)
    if (onStepChange) onStepChange(currentStep);
  }

  /**
   * Schedule notes for a step
   */
  function scheduleStep(step, time) {
    if (step < 0 || step >= STEPS) return;

    for (let t = 0; t < tracks.length; t++) {
      const track = tracks[t];
      if (track.muted) continue;
      if (track.solo && !tracks.some(tr => tr.solo && tr !== track && tr.steps[step].active)) {
        // Only play solo'd tracks
      }

      const stepData = track.steps[step];
      if (!stepData.active) continue;

      if (t === 1 && stepData.pitchClasses && stepData.pitchClasses.length > 0) {
        // Chord track: play multiple notes
        for (const pc of stepData.pitchClasses) {
          const midi = pc + (track.octave + 1) * 12;
          AudioEngine.playNote(midi, getStepDuration() * 1.5, stepData.velocity / 127, time);
        }
      } else {
        // Single note track
        const duration = t === 3 ? getStepDuration() * 0.3 : getStepDuration() * 1.5;
        AudioEngine.playNote(stepData.note, duration, stepData.velocity / 127, time);
      }
    }
  }

  /**
   * Toggle a step on/off
   */
  function toggleStep(trackIndex, stepIndex) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    if (stepIndex < 0 || stepIndex >= STEPS) return;

    tracks[trackIndex].steps[stepIndex].active = !tracks[trackIndex].steps[stepIndex].active;

    // Play preview note if activated
    if (tracks[trackIndex].steps[stepIndex].active) {
      const stepData = tracks[trackIndex].steps[stepIndex];
      if (trackIndex === 1 && stepData.pitchClasses && stepData.pitchClasses.length > 0) {
        for (const pc of stepData.pitchClasses) {
          const midi = pc + (tracks[trackIndex].octave + 1) * 12;
          AudioEngine.playNote(midi, 0.3, 0.5);
        }
      } else {
        AudioEngine.playNote(stepData.note, 0.3, 0.5);
      }
    }

    if (onPatternChange) onPatternChange();
  }

  /**
   * Set note for a step
   */
  function setStepNote(trackIndex, stepIndex, midi) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    if (stepIndex < 0 || stepIndex >= STEPS) return;
    tracks[trackIndex].steps[stepIndex].note = midi;
  }

  /**
   * Set chord pitch classes for a step (chord track)
   */
  function setStepChord(trackIndex, stepIndex, pitchClasses) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    if (stepIndex < 0 || stepIndex >= STEPS) return;
    tracks[trackIndex].steps[stepIndex].pitchClasses = [...pitchClasses];
    tracks[trackIndex].steps[stepIndex].active = pitchClasses.length > 0;
  }

  /**
   * Set velocity for a step
   */
  function setStepVelocity(trackIndex, stepIndex, velocity) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    if (stepIndex < 0 || stepIndex >= STEPS) return;
    tracks[trackIndex].steps[stepIndex].velocity = Utils.clamp(velocity, 1, 127);
  }

  /**
   * Clear all steps
   */
  function clearAll() {
    for (const track of tracks) {
      for (const step of track.steps) {
        step.active = false;
        step.pitchClasses = [];
      }
    }
    if (onPatternChange) onPatternChange();
  }

  /**
   * Clear a specific track
   */
  function clearTrack(trackIndex) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    for (const step of tracks[trackIndex].steps) {
      step.active = false;
      step.pitchClasses = [];
    }
    if (onPatternChange) onPatternChange();
  }

  /**
   * Randomize a track
   */
  function randomizeTrack(trackIndex) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    const track = tracks[trackIndex];

    for (let s = 0; s < STEPS; s++) {
      const active = Math.random() > 0.5;
      track.steps[s].active = active;
      if (active) {
        if (trackIndex === 3) {
          // Percussion: random high notes
          track.steps[s].note = 70 + Math.floor(Math.random() * 20);
        } else {
          // Melodic: notes from current scale
          track.steps[s].note = track.octave * 12 + 12 + Math.floor(Math.random() * 12);
        }
        track.steps[s].velocity = 60 + Math.floor(Math.random() * 60);
      }
    }
    if (onPatternChange) onPatternChange();
  }

  /**
   * Set BPM
   */
  function setBPM(newBpm) {
    bpm = Utils.clamp(newBpm, 40, 240);
  }

  /**
   * Set swing amount (0-1)
   */
  function setSwing(value) {
    swing = Utils.clamp(value, 0, 1);
  }

  /**
   * Toggle mute on a track
   */
  function toggleMute(trackIndex) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    tracks[trackIndex].muted = !tracks[trackIndex].muted;
  }

  /**
   * Toggle solo on a track
   */
  function toggleSolo(trackIndex) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    tracks[trackIndex].solo = !tracks[trackIndex].solo;
  }

  /**
   * Set track volume
   */
  function setTrackVolume(trackIndex, volume) {
    if (trackIndex < 0 || trackIndex >= tracks.length) return;
    tracks[trackIndex].volume = Utils.clamp(volume, 0, 1);
  }

  /**
   * Save pattern to localStorage
   */
  function savePattern(name) {
    const data = serializePattern();
    savedPatterns.set(name, data);
    saveToStorage();
  }

  /**
   * Load pattern from saved patterns
   */
  function loadPattern(name) {
    const data = savedPatterns.get(name);
    if (!data) return false;
    deserializePattern(data);
    if (onPatternChange) onPatternChange();
    return true;
  }

  /**
   * Delete a saved pattern
   */
  function deletePattern(name) {
    savedPatterns.delete(name);
    saveToStorage();
  }

  /**
   * Get list of saved pattern names
   */
  function getSavedPatternNames() {
    return [...savedPatterns.keys()];
  }

  /**
   * Serialize current pattern to JSON-compatible object
   */
  function serializePattern() {
    return {
      tracks: tracks.map(t => ({
        steps: t.steps.map(s => ({
          active: s.active,
          note: s.note,
          velocity: s.velocity,
          pitchClasses: [...s.pitchClasses]
        })),
        volume: t.volume,
        muted: t.muted,
        waveform: t.waveform,
        octave: t.octave
      })),
      bpm: bpm,
      swing: swing
    };
  }

  /**
   * Deserialize pattern data
   */
  function deserializePattern(data) {
    if (!data || !data.tracks) return;

    for (let t = 0; t < Math.min(data.tracks.length, tracks.length); t++) {
      const src = data.tracks[t];
      tracks[t].volume = src.volume || 0.7;
      tracks[t].muted = src.muted || false;
      tracks[t].waveform = src.waveform || tracks[t].waveform;
      tracks[t].octave = src.octave || tracks[t].octave;

      for (let s = 0; s < Math.min(src.steps.length, STEPS); s++) {
        tracks[t].steps[s].active = src.steps[s].active;
        tracks[t].steps[s].note = src.steps[s].note;
        tracks[t].steps[s].velocity = src.steps[s].velocity;
        tracks[t].steps[s].pitchClasses = src.steps[s].pitchClasses || [];
      }
    }

    if (data.bpm) bpm = data.bpm;
    if (data.swing !== undefined) swing = data.swing;
  }

  /**
   * Save to localStorage
   */
  function saveToStorage() {
    try {
      const data = {
        patterns: [...savedPatterns.entries()],
        current: serializePattern()
      };
      localStorage.setItem('harmonicgrid_patterns', JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  }

  /**
   * Load from localStorage
   */
  function loadFromStorage() {
    try {
      const raw = localStorage.getItem('harmonicgrid_patterns');
      if (!raw) return;
      const data = JSON.parse(raw);

      if (data.patterns) {
        for (const [name, pattern] of data.patterns) {
          savedPatterns.set(name, pattern);
        }
      }

      if (data.current) {
        deserializePattern(data.current);
      }
    } catch (e) {
      console.warn('Failed to load from localStorage:', e);
    }
  }

  /**
   * Get all data for export
   */
  function getExportData() {
    return {
      tracks: tracks.map(t => ({
        name: t.name,
        color: t.color,
        waveform: t.waveform,
        octave: t.octave,
        volume: t.volume,
        muted: t.muted,
        steps: t.steps.map(s => ({
          active: s.active,
          note: s.note,
          velocity: s.velocity,
          pitchClasses: [...s.pitchClasses]
        }))
      })),
      bpm,
      swing,
      steps: STEPS
    };
  }

  /**
   * Set callbacks
   */
  function setOnStepChange(callback) { onStepChange = callback; }
  function setOnPatternChange(callback) { onPatternChange = callback; }

  return {
    init,
    play,
    stop,
    togglePlay,
    toggleStep,
    setStepNote,
    setStepChord,
    setStepVelocity,
    clearAll,
    clearTrack,
    randomizeTrack,
    setBPM,
    setSwing,
    toggleMute,
    toggleSolo,
    setTrackVolume,
    savePattern,
    loadPattern,
    deletePattern,
    getSavedPatternNames,
    serializePattern,
    getExportData,
    setOnStepChange,
    setOnPatternChange,
    get tracks() { return tracks; },
    get bpm() { return bpm; },
    get swing() { return swing; },
    get isPlaying() { return isPlaying; },
    get currentStep() { return currentStep; },
    get STEPS() { return STEPS; },
    TRACK_NAMES,
    TRACK_COLORS
  };
})();
