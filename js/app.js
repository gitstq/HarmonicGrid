/**
 * HarmonicGrid - Main Application
 * Coordinates all modules, manages UI state, handles events
 */

const App = (() => {
  'use strict';

  // Application state
  let state = {
    rootPitchClass: 0,
    scaleType: 'major',
    baseOctave: 4,
    waveform: 'sawtooth',
    bpm: 120,
    swing: 0,
    masterVolume: 0.7,
    attack: 0.02,
    decay: 0.1,
    sustain: 0.7,
    release: 0.3,
    reverbMix: 0.2,
    filterEnabled: false,
    filterCutoff: 8000,
    filterResonance: 1
  };

  // DOM references
  let dom = {};

  /**
   * Initialize the application
   */
  function init() {
    cacheDom();
    loadSettings();
    initModules();
    buildUI();
    bindEvents();
    startVisualization();
    updateUI();
    registerServiceWorker();
  }

  /**
   * Cache DOM element references
   */
  function cacheDom() {
    dom.tonnetzCanvas = document.getElementById('tonnetz-canvas');
    dom.sequencerGrid = document.getElementById('sequencer-grid');
    dom.transportPlay = document.getElementById('btn-play');
    dom.transportStop = document.getElementById('btn-stop');
    dom.transportRecord = document.getElementById('btn-record');
    dom.bpmInput = document.getElementById('bpm-input');
    dom.bpmDisplay = document.getElementById('bpm-display');
    dom.swingInput = document.getElementById('swing-input');
    dom.swingDisplay = document.getElementById('swing-display');
    dom.masterVolume = document.getElementById('master-volume');
    dom.volumeDisplay = document.getElementById('volume-display');
    dom.waveformSelect = document.getElementById('waveform-select');
    dom.scaleSelect = document.getElementById('scale-select');
    dom.rootSelect = document.getElementById('root-select');
    dom.chordDisplay = document.getElementById('chord-display');
    dom.chordSuggestions = document.getElementById('chord-suggestions');
    dom.progressionSelect = document.getElementById('progression-select');
    dom.attackInput = document.getElementById('attack-input');
    dom.decayInput = document.getElementById('decay-input');
    dom.sustainInput = document.getElementById('sustain-input');
    dom.releaseInput = document.getElementById('release-input');
    dom.attackDisplay = document.getElementById('attack-display');
    dom.decayDisplay = document.getElementById('decay-display');
    dom.sustainDisplay = document.getElementById('sustain-display');
    dom.releaseDisplay = document.getElementById('release-display');
    dom.reverbInput = document.getElementById('reverb-input');
    dom.reverbDisplay = document.getElementById('reverb-display');
    dom.filterToggle = document.getElementById('filter-toggle');
    dom.filterCutoff = document.getElementById('filter-cutoff');
    dom.filterResonance = document.getElementById('filter-resonance');
    dom.cutoffDisplay = document.getElementById('cutoff-display');
    dom.resoDisplay = document.getElementById('reso-display');
    dom.visualizerCanvas = document.getElementById('visualizer-canvas');
    dom.exportMidi = document.getElementById('btn-export-midi');
    dom.exportWav = document.getElementById('btn-export-wav');
    dom.btnClear = document.getElementById('btn-clear');
    dom.btnRandomize = document.getElementById('btn-randomize');
    dom.patternName = document.getElementById('pattern-name');
    dom.btnSavePattern = document.getElementById('btn-save-pattern');
    dom.btnLoadPattern = document.getElementById('btn-load-pattern');
    dom.patternList = document.getElementById('pattern-list');
    dom.octaveSelect = document.getElementById('octave-select');
    dom.transformP = document.getElementById('btn-transform-p');
    dom.transformR = document.getElementById('btn-transform-r');
    dom.transformL = document.getElementById('btn-transform-l');
    dom.playChordBtn = document.getElementById('btn-play-chord');
    dom.clearSelectionBtn = document.getElementById('btn-clear-selection');
    dom.exportStatus = document.getElementById('export-status');
    dom.infoPanel = document.getElementById('info-panel');
    dom.infoPanelContent = document.getElementById('info-panel-content');
  }

  /**
   * Load saved settings from localStorage
   */
  function loadSettings() {
    try {
      const saved = localStorage.getItem('harmonicgrid_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.assign(state, parsed);
      }
    } catch (e) {
      console.warn('Failed to load settings:', e);
    }
  }

  /**
   * Save settings to localStorage
   */
  function saveSettings() {
    try {
      localStorage.setItem('harmonicgrid_settings', JSON.stringify(state));
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
  }

  /**
   * Initialize all modules
   */
  function initModules() {
    // Initialize audio engine (lazy, on first interaction)
    // AudioEngine.init() will be called on first user gesture

    // Initialize Tonnetz
    Tonnetz.init(dom.tonnetzCanvas);
    Tonnetz.setOnNoteSelect(onTonnetzNoteSelect);
    Tonnetz.setOnNotePlay(onTonnetzNotePlay);
    Tonnetz.setBaseOctave(state.baseOctave);

    // Initialize Sequencer
    Sequencer.init();
    Sequencer.setBPM(state.bpm);
    Sequencer.setSwing(state.swing);
    Sequencer.setOnStepChange(onSequencerStepChange);
    Sequencer.setOnPatternChange(onSequencerPatternChange);
  }

  /**
   * Build the sequencer grid UI
   */
  function buildUI() {
    buildSequencerGrid();
    buildScaleSelect();
    buildRootSelect();
    buildWaveformSelect();
    buildProgressionSelect();
    updatePatternList();
  }

  /**
   * Build the sequencer step grid
   */
  function buildSequencerGrid() {
    const grid = dom.sequencerGrid;
    if (!grid) return;
    grid.innerHTML = '';

    const tracks = Sequencer.tracks;
    const steps = Sequencer.STEPS;

    for (let t = 0; t < tracks.length; t++) {
      const trackRow = document.createElement('div');
      trackRow.className = 'seq-track';

      // Track label
      const label = document.createElement('div');
      label.className = 'seq-track-label';
      label.innerHTML = `
        <span class="track-name" style="color:${tracks[t].color}">${tracks[t].name}</span>
        <div class="track-controls">
          <button class="btn-sm btn-mute ${tracks[t].muted ? 'active' : ''}" data-track="${t}" data-action="mute">M</button>
          <button class="btn-sm btn-solo ${tracks[t].solo ? 'active' : ''}" data-track="${t}" data-action="solo">S</button>
        </div>
      `;
      trackRow.appendChild(label);

      // Steps
      const stepsContainer = document.createElement('div');
      stepsContainer.className = 'seq-steps';

      for (let s = 0; s < steps; s++) {
        const step = document.createElement('div');
        step.className = 'seq-step';
        step.dataset.track = t;
        step.dataset.step = s;

        if (tracks[t].steps[s].active) {
          step.classList.add('active');
          step.style.backgroundColor = tracks[t].color;
          step.style.boxShadow = `0 0 8px ${tracks[t].color}40`;
        }

        // Group visual: every 4 steps
        if (s % 4 === 0) step.classList.add('beat-start');

        stepsContainer.appendChild(step);
      }

      trackRow.appendChild(stepsContainer);
      grid.appendChild(trackRow);
    }
  }

  /**
   * Build scale selector dropdown
   */
  function buildScaleSelect() {
    const select = dom.scaleSelect;
    if (!select) return;
    select.innerHTML = '';

    for (const [key, name] of Object.entries(Utils.SCALE_NAMES)) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = name;
      if (key === state.scaleType) option.selected = true;
      select.appendChild(option);
    }
  }

  /**
   * Build root note selector
   */
  function buildRootSelect() {
    const select = dom.rootSelect;
    if (!select) return;
    select.innerHTML = '';

    for (let i = 0; i < 12; i++) {
      const option = document.createElement('option');
      option.value = i;
      option.textContent = Utils.pitchClassName(i);
      if (i === state.rootPitchClass) option.selected = true;
      select.appendChild(option);
    }
  }

  /**
   * Build waveform selector
   */
  function buildWaveformSelect() {
    const select = dom.waveformSelect;
    if (!select) return;
    select.innerHTML = '';

    ['sine', 'square', 'sawtooth', 'triangle'].forEach(type => {
      const option = document.createElement('option');
      option.value = type;
      option.textContent = type.charAt(0).toUpperCase() + type.slice(1);
      if (type === state.waveform) option.selected = true;
      select.appendChild(option);
    });
  }

  /**
   * Build progression selector
   */
  function buildProgressionSelect() {
    const select = dom.progressionSelect;
    if (!select) return;
    select.innerHTML = '<option value="">-- Select Progression --</option>';

    const progressions = ChordEngine.getCommonProgressions(state.rootPitchClass, state.scaleType);
    for (const prog of progressions) {
      const option = document.createElement('option');
      option.value = prog.name;
      option.textContent = `${prog.name}: ${prog.chords.map(c => c.name).join(' - ')}`;
      select.appendChild(option);
    }
  }

  /**
   * Bind all event listeners
   */
  function bindEvents() {
    // Transport controls
    if (dom.transportPlay) dom.transportPlay.addEventListener('click', onPlay);
    if (dom.transportStop) dom.transportStop.addEventListener('click', onStop);
    if (dom.transportRecord) dom.transportRecord.addEventListener('click', onRecordToggle);

    // BPM
    if (dom.bpmInput) {
      dom.bpmInput.addEventListener('input', () => {
        const bpm = parseInt(dom.bpmInput.value) || 120;
        state.bpm = bpm;
        Sequencer.setBPM(bpm);
        if (dom.bpmDisplay) dom.bpmDisplay.textContent = bpm + ' BPM';
        saveSettings();
      });
    }

    // Swing
    if (dom.swingInput) {
      dom.swingInput.addEventListener('input', () => {
        const swing = parseInt(dom.swingInput.value) || 0;
        state.swing = swing;
        Sequencer.setSwing(swing / 100);
        if (dom.swingDisplay) dom.swingDisplay.textContent = swing + '%';
        saveSettings();
      });
    }

    // Master volume
    if (dom.masterVolume) {
      dom.masterVolume.addEventListener('input', () => {
        const vol = parseInt(dom.masterVolume.value) / 100;
        state.masterVolume = vol;
        AudioEngine.setMasterVolume(vol);
        if (dom.volumeDisplay) dom.volumeDisplay.textContent = Math.round(vol * 100) + '%';
        saveSettings();
      });
    }

    // Waveform
    if (dom.waveformSelect) {
      dom.waveformSelect.addEventListener('change', () => {
        state.waveform = dom.waveformSelect.value;
        AudioEngine.setWaveform(state.waveform);
        saveSettings();
      });
    }

    // Scale
    if (dom.scaleSelect) {
      dom.scaleSelect.addEventListener('change', () => {
        state.scaleType = dom.scaleSelect.value;
        Tonnetz.setScale(state.rootPitchClass, state.scaleType);
        buildProgressionSelect();
        updateChordSuggestions();
        saveSettings();
      });
    }

    // Root
    if (dom.rootSelect) {
      dom.rootSelect.addEventListener('change', () => {
        state.rootPitchClass = parseInt(dom.rootSelect.value);
        Tonnetz.setScale(state.rootPitchClass, state.scaleType);
        buildProgressionSelect();
        updateChordSuggestions();
        saveSettings();
      });
    }

    // Octave
    if (dom.octaveSelect) {
      dom.octaveSelect.addEventListener('change', () => {
        state.baseOctave = parseInt(dom.octaveSelect.value);
        Tonnetz.setBaseOctave(state.baseOctave);
        saveSettings();
      });
    }

    // ADSR
    if (dom.attackInput) dom.attackInput.addEventListener('input', updateADSR);
    if (dom.decayInput) dom.decayInput.addEventListener('input', updateADSR);
    if (dom.sustainInput) dom.sustainInput.addEventListener('input', updateADSR);
    if (dom.releaseInput) dom.releaseInput.addEventListener('input', updateADSR);

    // Reverb
    if (dom.reverbInput) {
      dom.reverbInput.addEventListener('input', () => {
        const val = parseInt(dom.reverbInput.value) / 100;
        state.reverbMix = val;
        AudioEngine.setReverbMix(val);
        if (dom.reverbDisplay) dom.reverbDisplay.textContent = Math.round(val * 100) + '%';
        saveSettings();
      });
    }

    // Filter
    if (dom.filterToggle) {
      dom.filterToggle.addEventListener('change', () => {
        state.filterEnabled = dom.filterToggle.checked;
        updateFilter();
        saveSettings();
      });
    }
    if (dom.filterCutoff) dom.filterCutoff.addEventListener('input', updateFilter);
    if (dom.filterResonance) dom.filterResonance.addEventListener('input', updateFilter);

    // Sequencer grid clicks
    if (dom.sequencerGrid) {
      dom.sequencerGrid.addEventListener('click', onSequencerClick);
    }

    // Transport buttons
    if (dom.btnClear) dom.btnClear.addEventListener('click', () => {
      Sequencer.clearAll();
      buildSequencerGrid();
    });

    if (dom.btnRandomize) dom.btnRandomize.addEventListener('click', () => {
      Sequencer.randomizeTrack(0); // Randomize bass
      Sequencer.randomizeTrack(2); // Randomize melody
      buildSequencerGrid();
    });

    // Pattern save/load
    if (dom.btnSavePattern) dom.btnSavePattern.addEventListener('click', onSavePattern);
    if (dom.btnLoadPattern) dom.btnLoadPattern.addEventListener('click', onLoadPattern);

    // Neo-Riemannian transformations
    if (dom.transformP) dom.transformP.addEventListener('click', () => Tonnetz.transformParallel());
    if (dom.transformR) dom.transformR.addEventListener('click', () => Tonnetz.transformRelative());
    if (dom.transformL) dom.transformL.addEventListener('click', () => Tonnetz.transformLeadingTone());

    if (dom.playChordBtn) dom.playChordBtn.addEventListener('click', () => Tonnetz.playChordNotes());
    if (dom.clearSelectionBtn) dom.clearSelectionBtn.addEventListener('click', () => Tonnetz.clearSelection());

    // Export
    if (dom.exportMidi) dom.exportMidi.addEventListener('click', onExportMidi);
    if (dom.exportWav) dom.exportWav.addEventListener('click', onExportWav);

    // Progression select
    if (dom.progressionSelect) {
      dom.progressionSelect.addEventListener('change', onProgressionSelect);
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', onKeyDown);

    // Window resize
    window.addEventListener('resize', Utils.debounce(() => {
      Tonnetz.resize();
    }, 200));

    // First interaction to init audio
    document.addEventListener('click', initAudioOnFirstInteraction, { once: true });
    document.addEventListener('keydown', initAudioOnFirstInteraction, { once: true });
  }

  /**
   * Initialize audio context on first user interaction
   */
  function initAudioOnFirstInteraction() {
    AudioEngine.init();
    AudioEngine.setMasterVolume(state.masterVolume);
    AudioEngine.setWaveform(state.waveform);
    AudioEngine.setADSR(state.attack, state.decay, state.sustain, state.release);
    AudioEngine.setReverbMix(state.reverbMix);
    AudioEngine.setFilter(state.filterCutoff, state.filterResonance, state.filterEnabled);
  }

  // Event handlers

  function onPlay() {
    initAudioOnFirstInteraction();
    Sequencer.togglePlay();
    updateTransportUI();
  }

  function onStop() {
    Sequencer.stop();
    updateTransportUI();
    // Reset step highlights
    document.querySelectorAll('.seq-step.current').forEach(el => el.classList.remove('current'));
  }

  function onRecordToggle() {
    // Record mode: clicking sequencer steps while playing adds notes in real-time
    if (dom.transportRecord) {
      dom.transportRecord.classList.toggle('active');
    }
  }

  function onSequencerClick(e) {
    const step = e.target.closest('.seq-step');
    if (!step) return;

    const trackIndex = parseInt(step.dataset.track);
    const stepIndex = parseInt(step.dataset.step);

    Sequencer.toggleStep(trackIndex, stepIndex);

    // Update visual
    const track = Sequencer.tracks[trackIndex];
    const stepData = track.steps[stepIndex];

    if (stepData.active) {
      step.classList.add('active');
      step.style.backgroundColor = track.color;
      step.style.boxShadow = `0 0 8px ${track.color}40`;
    } else {
      step.classList.remove('active');
      step.style.backgroundColor = '';
      step.style.boxShadow = '';
    }
  }

  function onSequencerStepChange(step) {
    // Update step highlight
    document.querySelectorAll('.seq-step.current').forEach(el => el.classList.remove('current'));

    if (step >= 0) {
      document.querySelectorAll(`.seq-step[data-step="${step}"]`).forEach(el => {
        el.classList.add('current');
      });
    }
  }

  function onSequencerPatternChange() {
    // Pattern changed, could auto-save
  }

  function onTonnetzNoteSelect(pitchClasses) {
    // Update chord display
    const chord = Utils.identifyChord(pitchClasses);
    if (dom.chordDisplay) {
      if (chord) {
        dom.chordDisplay.textContent = chord.name;
        dom.chordDisplay.style.color = Utils.noteColor(chord.root);
        dom.chordDisplay.style.textShadow = `0 0 10px ${Utils.noteColor(chord.root)}60`;
      } else if (pitchClasses.length > 0) {
        dom.chordDisplay.textContent = pitchClasses.map(pc => Utils.pitchClassName(pc)).join(', ');
        dom.chordDisplay.style.color = '#a0a0c0';
        dom.chordDisplay.style.textShadow = 'none';
      } else {
        dom.chordDisplay.textContent = 'Click notes to build chords';
        dom.chordDisplay.style.color = '#555580';
        dom.chordDisplay.style.textShadow = 'none';
      }
    }

    updateChordSuggestions();
  }

  function onTonnetzNotePlay(pitchClass, midi) {
    // Note played on Tonnetz - could trigger visual feedback
  }

  function onProgressionSelect() {
    const name = dom.progressionSelect.value;
    if (!name) return;

    const progressions = ChordEngine.getCommonProgressions(state.rootPitchClass, state.scaleType);
    const prog = progressions.find(p => p.name === name);
    if (!prog) return;

    // Apply progression to chord track (track 1)
    const stepsPerChord = Math.floor(Sequencer.STEPS / prog.chords.length);
    for (let i = 0; i < prog.chords.length; i++) {
      const chord = prog.chords[i];
      for (let s = 0; s < stepsPerChord; s++) {
        const stepIndex = i * stepsPerChord + s;
        if (stepIndex < Sequencer.STEPS) {
          Sequencer.setStepChord(1, stepIndex, chord.pitchClasses);
        }
      }
    }

    buildSequencerGrid();
  }

  function updateADSR() {
    state.attack = parseFloat(dom.attackInput?.value || 0.02) / 1000;
    state.decay = parseFloat(dom.decayInput?.value || 0.1) / 1000;
    state.sustain = parseFloat(dom.sustainInput?.value || 0.7) / 100;
    state.release = parseFloat(dom.releaseInput?.value || 0.3) / 1000;
    if (dom.attackDisplay) dom.attackDisplay.textContent = state.attack.toFixed(2) + 's';
    if (dom.decayDisplay) dom.decayDisplay.textContent = state.decay.toFixed(2) + 's';
    if (dom.sustainDisplay) dom.sustainDisplay.textContent = state.sustain.toFixed(2);
    if (dom.releaseDisplay) dom.releaseDisplay.textContent = state.release.toFixed(2) + 's';
    AudioEngine.setADSR(state.attack, state.decay, state.sustain, state.release);
    saveSettings();
  }

  function updateFilter() {
    state.filterCutoff = parseInt(dom.filterCutoff?.value || 8000);
    state.filterResonance = parseFloat(dom.filterResonance?.value || 1);
    if (dom.cutoffDisplay) dom.cutoffDisplay.textContent = state.filterCutoff;
    if (dom.resoDisplay) dom.resoDisplay.textContent = state.filterResonance.toFixed(1);
    AudioEngine.setFilter(state.filterCutoff, state.filterResonance, state.filterEnabled);
    saveSettings();
  }

  function updateChordSuggestions() {
    if (!dom.chordSuggestions) return;

    const selectedPcs = [...Tonnetz.selectedNotes];
    if (selectedPcs.length === 0) {
      dom.chordSuggestions.innerHTML = '<div class="suggestion-hint">Select notes on the Tonnetz to get chord suggestions</div>';
      return;
    }

    const chord = Utils.identifyChord(selectedPcs);
    if (!chord) {
      dom.chordSuggestions.innerHTML = '<div class="suggestion-hint">Add more notes to identify a chord</div>';
      return;
    }

    const suggestions = ChordEngine.suggestNextChords(
      chord.root, chord.type, state.rootPitchClass, state.scaleType
    );

    let html = '<div class="suggestions-title">Next Chord Suggestions:</div>';
    for (const sug of suggestions) {
      html += `<div class="suggestion-item" data-chord='${JSON.stringify(sug.chord.pitchClasses)}'>
        <span class="suggestion-name" style="color:${Utils.noteColor(sug.chord.root)}">${sug.chord.name}</span>
        <span class="suggestion-score">Score: ${sug.score}</span>
      </div>`;
    }

    dom.chordSuggestions.innerHTML = html;

    // Click to apply suggestion
    dom.chordSuggestions.querySelectorAll('.suggestion-item').forEach(item => {
      item.addEventListener('click', () => {
        const pcs = JSON.parse(item.dataset.chord);
        Tonnetz.clearSelection();
        pcs.forEach(pc => Tonnetz.toggleNote(pc));
      });
    });
  }

  function onSavePattern() {
    const name = dom.patternName?.value?.trim();
    if (!name) {
      alert('Please enter a pattern name');
      return;
    }
    Sequencer.savePattern(name);
    updatePatternList();
    dom.patternName.value = '';
  }

  function onLoadPattern() {
    const selected = dom.patternList?.value;
    if (!selected) {
      alert('Please select a pattern to load');
      return;
    }
    if (confirm(`Load pattern "${selected}"? Current pattern will be replaced.`)) {
      Sequencer.loadPattern(selected);
      buildSequencerGrid();
      updateUI();
    }
  }

  function updatePatternList() {
    if (!dom.patternList) return;
    const names = Sequencer.getSavedPatternNames();
    dom.patternList.innerHTML = '<option value="">-- Saved Patterns --</option>';
    for (const name of names) {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      dom.patternList.appendChild(option);
    }
  }

  function onExportMidi() {
    const data = Sequencer.getExportData();
    MidiExport.exportMidi(data, 0, 'harmonicgrid-midi');
  }

  function onExportWav() {
    const data = Sequencer.getExportData();
    WavExport.exportWav(data, 'harmonicgrid-audio');
  }

  function onKeyDown(e) {
    // Don't capture when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        onPlay();
        break;
      case 'Escape':
        onStop();
        break;
      case 'KeyC':
        if (e.ctrlKey || e.metaKey) return;
        Tonnetz.clearSelection();
        break;
      case 'KeyP':
        Tonnetz.transformParallel();
        break;
      case 'KeyR':
        Tonnetz.transformRelative();
        break;
      case 'KeyL':
        Tonnetz.transformLeadingTone();
        break;
    }
  }

  /**
   * Update transport button states
   */
  function updateTransportUI() {
    if (dom.transportPlay) {
      dom.transportPlay.classList.toggle('active', Sequencer.isPlaying);
      dom.transportPlay.innerHTML = Sequencer.isPlaying
        ? '<i class="icon">&#9646;&#9646;</i> Pause'
        : '<i class="icon">&#9654;</i> Play';
    }
  }

  /**
   * Update all UI elements to match current state
   */
  function updateUI() {
    if (dom.bpmInput) dom.bpmInput.value = state.bpm;
    if (dom.bpmDisplay) dom.bpmDisplay.textContent = state.bpm + ' BPM';
    if (dom.swingInput) dom.swingInput.value = Math.round(state.swing * 100);
    if (dom.swingDisplay) dom.swingDisplay.textContent = Math.round(state.swing * 100) + '%';
    if (dom.masterVolume) dom.masterVolume.value = Math.round(state.masterVolume * 100);
    if (dom.volumeDisplay) dom.volumeDisplay.textContent = Math.round(state.masterVolume * 100) + '%';
    if (dom.attackInput) dom.attackInput.value = Math.round(state.attack * 1000);
    if (dom.decayInput) dom.decayInput.value = Math.round(state.decay * 1000);
    if (dom.sustainInput) dom.sustainInput.value = Math.round(state.sustain * 100);
    if (dom.releaseInput) dom.releaseInput.value = Math.round(state.release * 1000);
    if (dom.attackDisplay) dom.attackDisplay.textContent = state.attack.toFixed(2) + 's';
    if (dom.decayDisplay) dom.decayDisplay.textContent = state.decay.toFixed(2) + 's';
    if (dom.sustainDisplay) dom.sustainDisplay.textContent = state.sustain.toFixed(2);
    if (dom.releaseDisplay) dom.releaseDisplay.textContent = state.release.toFixed(2) + 's';
    if (dom.reverbInput) dom.reverbInput.value = Math.round(state.reverbMix * 100);
    if (dom.reverbDisplay) dom.reverbDisplay.textContent = Math.round(state.reverbMix * 100) + '%';
    if (dom.filterCutoff) dom.filterCutoff.value = state.filterCutoff;
    if (dom.filterResonance) dom.filterResonance.value = state.filterResonance;
    if (dom.cutoffDisplay) dom.cutoffDisplay.textContent = state.filterCutoff;
    if (dom.resoDisplay) dom.resoDisplay.textContent = state.filterResonance.toFixed(1);
    if (dom.filterToggle) dom.filterToggle.checked = state.filterEnabled;
    if (dom.octaveSelect) dom.octaveSelect.value = state.baseOctave;

    // Set scale overlay on Tonnetz
    Tonnetz.setScale(state.rootPitchClass, state.scaleType);

    updateTransportUI();
  }

  /**
   * Start the audio visualizer
   */
  function startVisualization() {
    const canvas = dom.visualizerCanvas;
    if (!canvas) return;
    const vCtx = canvas.getContext('2d');

    function drawVisualization() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      vCtx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);

      const w = rect.width;
      const h = rect.height;

      vCtx.clearRect(0, 0, w, h);

      const freqData = AudioEngine.getAnalyserData();
      if (freqData) {
        const barCount = 32;
        const barWidth = w / barCount - 1;
        const step = Math.floor(freqData.length / barCount);

        for (let i = 0; i < barCount; i++) {
          const value = freqData[i * step] / 255;
          const barHeight = value * h * 0.9;

          const hue = 240 + value * 60;
          vCtx.fillStyle = `hsla(${hue}, 80%, ${50 + value * 30}%, ${0.3 + value * 0.7})`;
          vCtx.fillRect(
            i * (barWidth + 1),
            h - barHeight,
            barWidth,
            barHeight
          );
        }
      }

      requestAnimationFrame(drawVisualization);
    }

    drawVisualization();
  }

  /**
   * Register service worker for PWA
   */
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(err => {
        console.warn('Service Worker registration failed:', err);
      });
    }
  }

  return {
    init,
    state
  };
})();

// Start the application when DOM is ready
document.addEventListener('DOMContentLoaded', App.init);
