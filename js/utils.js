/**
 * HarmonicGrid - Music Theory Utilities
 * Note names, frequencies, intervals, color helpers, math utilities
 */

const Utils = (() => {
  'use strict';

  // Note names (English notation)
  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

  // Interval names (semitone offset -> name)
  const INTERVAL_NAMES = [
    'P1', 'm2', 'M2', 'm3', 'M3', 'P4',
    'TT', 'P5', 'm6', 'M6', 'm7', 'M7'
  ];

  // Scale definitions (intervals from root)
  const SCALES = {
    major:           [0, 2, 4, 5, 7, 9, 11],
    natural_minor:   [0, 2, 3, 5, 7, 8, 10],
    harmonic_minor:  [0, 2, 3, 5, 7, 8, 11],
    melodic_minor:   [0, 2, 3, 5, 7, 9, 11],
    dorian:          [0, 2, 3, 5, 7, 9, 10],
    phrygian:        [0, 1, 3, 5, 7, 8, 10],
    lydian:          [0, 2, 4, 6, 7, 9, 11],
    mixolydian:      [0, 2, 4, 5, 7, 9, 10],
    aeolian:         [0, 2, 3, 5, 7, 8, 10],
    locrian:         [0, 1, 3, 5, 6, 8, 10],
    pentatonic_major:[0, 2, 4, 7, 9],
    pentatonic_minor:[0, 3, 5, 7, 10],
    blues:           [0, 3, 5, 6, 7, 10],
    whole_tone:      [0, 2, 4, 6, 8, 10],
    chromatic:       [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  };

  // Scale display names
  const SCALE_NAMES = {
    major: 'Major (Ionian)',
    natural_minor: 'Natural Minor (Aeolian)',
    harmonic_minor: 'Harmonic Minor',
    melodic_minor: 'Melodic Minor',
    dorian: 'Dorian',
    phrygian: 'Phrygian',
    lydian: 'Lydian',
    mixolydian: 'Mixolydian',
    aeolian: 'Aeolian',
    locrian: 'Locrian',
    pentatonic_major: 'Pentatonic Major',
    pentatonic_minor: 'Pentatonic Minor',
    blues: 'Blues',
    whole_tone: 'Whole Tone',
    chromatic: 'Chromatic'
  };

  // Chord type definitions (intervals from root)
  const CHORD_TYPES = {
    major:          [0, 4, 7],
    minor:          [0, 3, 7],
    diminished:     [0, 3, 6],
    augmented:      [0, 4, 8],
    major7:         [0, 4, 7, 11],
    minor7:         [0, 3, 7, 10],
    dominant7:      [0, 4, 7, 10],
    diminished7:    [0, 3, 6, 9],
    half_dim7:      [0, 3, 6, 10],
    augmented7:     [0, 4, 8, 10],
    minor_major7:   [0, 3, 7, 11],
    sus2:           [0, 2, 7],
    sus4:           [0, 5, 7],
    power:          [0, 7],
    add9:           [0, 4, 7, 14],
    add11:          [0, 4, 7, 17],
    major9:         [0, 4, 7, 11, 14],
    minor9:         [0, 3, 7, 10, 14],
    dominant9:      [0, 4, 7, 10, 14],
    dominant13:     [0, 4, 7, 10, 14, 21]
  };

  // Chord symbol suffixes
  const CHORD_SUFFIXES = {
    major: '', minor: 'm', diminished: 'dim', augmented: 'aug',
    major7: 'maj7', minor7: 'm7', dominant7: '7',
    diminished7: 'dim7', half_dim7: 'm7b5', augmented7: 'aug7',
    minor_major7: 'mMaj7', sus2: 'sus2', sus4: 'sus4',
    power: '5', add9: 'add9', add11: 'add11',
    major9: 'maj9', minor9: 'm9', dominant9: '9',
    dominant13: '13'
  };

  // Note colors for visualization (chromatic circle)
  const NOTE_COLORS = [
    '#ff6b6b', // C - red
    '#ff9f43', // C# - orange
    '#feca57', // D - yellow
    '#48dbfb', // D# - light blue
    '#0abde3', // E - cyan
    '#10ac84', // F - green
    '#2ecc71', // F# - emerald
    '#54a0ff', // G - blue
    '#5f27cd', // G# - purple
    '#c44dff', // A - violet
    '#ff6b81', // A# - pink
    '#f368e0'  // B - magenta
  ];

  /**
   * Get MIDI note number to frequency
   */
  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /**
   * Get frequency from note name and octave
   */
  function noteToFreq(noteName, octave) {
    const noteIndex = NOTE_NAMES.indexOf(noteName);
    if (noteIndex === -1) return 0;
    const midi = (octave + 1) * 12 + noteIndex;
    return midiToFreq(midi);
  }

  /**
   * Get MIDI note number from note name and octave
   */
  function noteToMidi(noteName, octave) {
    const noteIndex = NOTE_NAMES.indexOf(noteName);
    if (noteIndex === -1) return 0;
    return (octave + 1) * 12 + noteIndex;
  }

  /**
   * Get note name from MIDI number
   */
  function midiToNoteName(midi) {
    const index = ((midi % 12) + 12) % 12;
    const octave = Math.floor(midi / 12) - 1;
    return NOTE_NAMES[index] + octave;
  }

  /**
   * Get pitch class index (0-11) from note name
   */
  function noteToPitchClass(noteName) {
    const clean = noteName.replace(/\d/g, '');
    return NOTE_NAMES.indexOf(clean);
  }

  /**
   * Get pitch class name from index (0-11)
   */
  function pitchClassName(index) {
    return NOTE_NAMES[((index % 12) + 12) % 12];
  }

  /**
   * Get pitch class name with flats
   */
  function pitchClassNameFlat(index) {
    return NOTE_NAMES_FLAT[((index % 12) + 12) % 12];
  }

  /**
   * Get color for a pitch class
   */
  function noteColor(pitchClass) {
    return NOTE_COLORS[((pitchClass % 12) + 12) % 12];
  }

  /**
   * Build a scale from root pitch class and scale type
   */
  function buildScale(rootPitchClass, scaleType) {
    const intervals = SCALES[scaleType];
    if (!intervals) return [];
    return intervals.map(i => (rootPitchClass + i) % 12);
  }

  /**
   * Check if a pitch class is in a given scale
   */
  function isInScale(pitchClass, rootPitchClass, scaleType) {
    const scale = buildScale(rootPitchClass, scaleType);
    return scale.includes(((pitchClass % 12) + 12) % 12);
  }

  /**
   * Identify chord from a set of pitch classes
   * Returns { root, type, name } or null
   */
  function identifyChord(pitchClasses) {
    if (!pitchClasses || pitchClasses.length < 2) return null;

    const sorted = [...new Set(pitchClasses.map(p => ((p % 12) + 12) % 12))].sort((a, b) => a - b);

    let bestMatch = null;
    let bestScore = -1;

    for (const root of sorted) {
      // Normalize to intervals from root
      const intervals = sorted.map(n => ((n - root) + 12) % 12).sort((a, b) => a - b);

      for (const [type, chordIntervals] of Object.entries(CHORD_TYPES)) {
        const chordSorted = [...chordIntervals].sort((a, b) => a - b);
        // Check if the sorted intervals match
        if (intervals.length === chordSorted.length &&
            intervals.every((v, i) => v === chordSorted[i])) {
          // Score: prefer simpler chords, more notes = higher confidence
          const score = chordSorted.length * 10 - chordSorted.length;
          if (score > bestScore) {
            bestScore = score;
            bestMatch = {
              root: root,
              type: type,
              name: pitchClassName(root) + CHORD_SUFFIXES[type],
              pitchClasses: sorted
            };
          }
        }
      }
    }

    return bestMatch;
  }

  /**
   * Get chord pitch classes from root and type
   */
  function getChordPitchClasses(root, type) {
    const intervals = CHORD_TYPES[type];
    if (!intervals) return [];
    return intervals.map(i => (root + i) % 12);
  }

  /**
   * Get interval name in semitones
   */
  function intervalName(semitones) {
    return INTERVAL_NAMES[((semitones % 12) + 12) % 12];
  }

  /**
   * Calculate voice leading cost between two chords
   * Lower is better (less movement)
   */
  function voiceLeadingCost(chordA, chordB) {
    const a = [...chordA].sort((x, y) => x - y);
    const b = [...chordB].sort((x, y) => x - y);
    let cost = 0;
    const len = Math.min(a.length, b.length);
    for (let i = 0; i < len; i++) {
      let diff = Math.abs(a[i] - b[i]);
      diff = Math.min(diff, 12 - diff); // Wrap around
      cost += diff;
    }
    return cost;
  }

  /**
   * Calculate dissonance score for a set of pitch classes
   * Higher = more dissonant
   */
  function dissonanceScore(pitchClasses) {
    if (pitchClasses.length < 2) return 0;
    const pcs = [...new Set(pitchClasses.map(p => ((p % 12) + 12) % 12))].sort((a, b) => a - b);
    let score = 0;

    // Dissonance weights for intervals
    const weights = { 0: 0, 1: 5, 2: 3, 3: 2, 4: 1, 5: 4, 6: 6, 7: 1, 8: 2, 9: 3, 10: 5, 11: 4 };

    for (let i = 0; i < pcs.length; i++) {
      for (let j = i + 1; j < pcs.length; j++) {
        const interval = ((pcs[j] - pcs[i]) + 12) % 12;
        score += weights[interval] || 0;
      }
    }

    return score;
  }

  // Hexagonal grid math utilities

  /**
   * Convert axial hex coordinates to pixel coordinates (flat-top hexagons)
   */
  function hexToPixel(q, r, size) {
    const x = size * (3 / 2 * q);
    const y = size * (Math.sqrt(3) / 2 * q + Math.sqrt(3) * r);
    return { x, y };
  }

  /**
   * Convert pixel coordinates to axial hex coordinates (flat-top)
   */
  function pixelToHex(x, y, size) {
    const q = (2 / 3 * x) / size;
    const r = (-1 / 3 * x + Math.sqrt(3) / 3 * y) / size;
    return hexRound(q, r);
  }

  /**
   * Round fractional hex coordinates to nearest hex
   */
  function hexRound(q, r) {
    const s = -q - r;
    let rq = Math.round(q);
    let rr = Math.round(r);
    let rs = Math.round(s);

    const dq = Math.abs(rq - q);
    const dr = Math.abs(rr - r);
    const ds = Math.abs(rs - s);

    if (dq > dr && dq > ds) {
      rq = -rr - rs;
    } else if (dr > ds) {
      rr = -rq - rs;
    } else {
      rs = -rq - rr;
    }

    return { q: rq, r: rr };
  }

  /**
   * Get the 6 neighbors of a hex cell (flat-top)
   */
  function hexNeighbors(q, r) {
    return [
      { q: q + 1, r: r },
      { q: q - 1, r: r },
      { q: q, r: r + 1 },
      { q: q, r: r - 1 },
      { q: q + 1, r: r - 1 },
      { q: q - 1, r: r + 1 }
    ];
  }

  /**
   * Get the 6 vertices of a flat-top hexagon for drawing
   */
  function hexCorners(cx, cy, size) {
    const corners = [];
    for (let i = 0; i < 6; i++) {
      const angle = Math.PI / 180 * (60 * i);
      corners.push({
        x: cx + size * Math.cos(angle),
        y: cy + size * Math.sin(angle)
      });
    }
    return corners;
  }

  /**
   * Debounce function
   */
  function debounce(fn, delay) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /**
   * Throttle function
   */
  function throttle(fn, limit) {
    let inThrottle = false;
    return function (...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => { inThrottle = false; }, limit);
      }
    };
  }

  /**
   * Clamp a value between min and max
   */
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /**
   * Linear interpolation
   */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * Format a number with leading zeros
   */
  function padZero(num, digits) {
    return String(num).padStart(digits, '0');
  }

  /**
   * Generate a unique ID
   */
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Convert HSL to hex color string
   */
  function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = n => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return '#' + f(0) + f(8) + f(4);
  }

  /**
   * Parse a hex color and adjust brightness
   */
  function adjustBrightness(hex, amount) {
    const num = parseInt(hex.replace('#', ''), 16);
    let r = clamp(((num >> 16) & 0xff) + amount, 0, 255);
    let g = clamp(((num >> 8) & 0xff) + amount, 0, 255);
    let b = clamp((num & 0xff) + amount, 0, 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /**
   * Set alpha on a hex color
   */
  function hexToRgba(hex, alpha) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = (num >> 16) & 0xff;
    const g = (num >> 8) & 0xff;
    const b = num & 0xff;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  return {
    NOTE_NAMES,
    NOTE_NAMES_FLAT,
    INTERVAL_NAMES,
    SCALES,
    SCALE_NAMES,
    CHORD_TYPES,
    CHORD_SUFFIXES,
    NOTE_COLORS,
    midiToFreq,
    noteToFreq,
    noteToMidi,
    midiToNoteName,
    noteToPitchClass,
    pitchClassName,
    pitchClassNameFlat,
    noteColor,
    buildScale,
    isInScale,
    identifyChord,
    getChordPitchClasses,
    intervalName,
    voiceLeadingCost,
    dissonanceScore,
    hexToPixel,
    pixelToHex,
    hexRound,
    hexNeighbors,
    hexCorners,
    debounce,
    throttle,
    clamp,
    lerp,
    padZero,
    uid,
    hslToHex,
    adjustBrightness,
    hexToRgba
  };
})();
