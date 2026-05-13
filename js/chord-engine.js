/**
 * HarmonicGrid - Chord Progression Engine
 * Diatonic harmony, common progressions, jazz progressions, voice leading
 */

const ChordEngine = (() => {
  'use strict';

  // Diatonic triads for major scale (intervals from root for each degree)
  const MAJOR_DIATONIC = [
    { intervals: [0, 4, 7], quality: 'major', symbol: '' },       // I
    { intervals: [0, 3, 7], quality: 'minor', symbol: 'm' },      // ii
    { intervals: [0, 3, 7], quality: 'minor', symbol: 'm' },      // iii
    { intervals: [0, 4, 7], quality: 'major', symbol: '' },       // IV
    { intervals: [0, 4, 7], quality: 'major', symbol: '' },       // V
    { intervals: [0, 3, 7], quality: 'minor', symbol: 'm' },      // vi
    { intervals: [0, 3, 6], quality: 'diminished', symbol: 'dim' } // vii°
  ];

  // Diatonic 7th chords for major scale
  const MAJOR_DIATONIC_7TH = [
    { intervals: [0, 4, 7, 11], quality: 'major7', symbol: 'maj7' },
    { intervals: [0, 3, 7, 10], quality: 'minor7', symbol: 'm7' },
    { intervals: [0, 3, 7, 11], quality: 'minorMaj7', symbol: 'mMaj7' },
    { intervals: [0, 4, 7, 11], quality: 'major7', symbol: 'maj7' },
    { intervals: [0, 4, 7, 10], quality: 'dominant7', symbol: '7' },
    { intervals: [0, 3, 7, 10], quality: 'minor7', symbol: 'm7' },
    { intervals: [0, 3, 6, 9], quality: 'diminished7', symbol: 'dim7' }
  ];

  // Diatonic triads for natural minor scale
  const MINOR_DIATONIC = [
    { intervals: [0, 3, 7], quality: 'minor', symbol: 'm' },      // i
    { intervals: [0, 3, 6], quality: 'diminished', symbol: 'dim' }, // ii°
    { intervals: [0, 4, 7], quality: 'major', symbol: '' },        // III (bIII)
    { intervals: [0, 3, 7], quality: 'minor', symbol: 'm' },       // iv
    { intervals: [0, 4, 7], quality: 'major', symbol: '' },        // v (or V)
    { intervals: [0, 4, 7], quality: 'major', symbol: '' },        // bVI
    { intervals: [0, 4, 7], quality: 'major', symbol: '' }         // bVII
  ];

  // Common chord progressions (as scale degree numbers, 0-indexed)
  const COMMON_PROGRESSIONS = [
    {
      name: 'Pop Classic',
      degrees: [0, 4, 5, 3], // I-V-vi-IV
      description: 'The most common pop progression'
    },
    {
      name: '50s Doo-Wop',
      degrees: [0, 4, 5, 3], // I-V-vi-IV (same degrees, different feel)
      description: 'Classic 1950s progression'
    },
    {
      name: 'Sad Progression',
      degrees: [5, 3, 0, 4], // vi-IV-I-V
      description: 'Emotional, melancholic feel'
    },
    {
      name: 'Rock Anthem',
      degrees: [0, 3, 4, 0], // I-IV-V-I
      description: 'Classic rock progression'
    },
    {
      name: 'Jazz ii-V-I',
      degrees: [1, 4, 0], // ii-V-I
      description: 'The most important jazz progression'
    },
    {
      name: 'Blues',
      degrees: [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4], // I-I-I-I-IV-IV-I-I-V-IV-I-V
      description: '12-bar blues'
    },
    {
      name: 'Andalusian Cadence',
      degrees: [4, 3, 2, 1], // iv-III-II-i (in minor)
      description: 'Flamenco/Spanish feel'
    },
    {
      name: 'Canon',
      degrees: [0, 4, 5, 3, 0, 4, 5, 3], // I-V-vi-iii-IV-I-IV-V
      description: 'Pachelbel Canon progression'
    },
    {
      name: 'Circle of Fifths',
      degrees: [0, 3, 6, 2, 5, 1], // I-IV-vii°-iii-vi-ii
      description: 'Descending circle of fifths'
    },
    {
      name: 'Royal Road',
      degrees: [4, 5, 3, 0], // IV-V-iii-I
      description: 'Japanese "Royal Road" progression'
    }
  ];

  // Jazz-specific progressions
  const JAZZ_PROGRESSIONS = [
    {
      name: 'Basic ii-V-I',
      degrees: [1, 4, 0],
      use7th: true,
      description: 'Foundation of jazz harmony'
    },
    {
      name: 'ii-V-I with Tritone Sub',
      degrees: [1, 6, 0], // ii-bII-I
      use7th: true,
      description: 'Tritone substitution on V'
    },
    {
      name: 'Rhythm Changes (A section)',
      degrees: [0, 5, 1, 0, 3, 6, 1, 0],
      use7th: true,
      description: 'Gershwin rhythm changes'
    },
    {
      name: 'Autumn Leaves',
      degrees: [1, 4, 6, 0, 3, 6, 1, 0],
      use7th: true,
      description: 'Classic jazz standard progression'
    },
    {
      name: 'Confirmation',
      degrees: [0, 4, 0, 6, 1, 4, 1, 6],
      use7th: true,
      description: 'Charlie Parker line progression'
    },
    {
      name: 'Blues for Alice',
      degrees: [0, 5, 0, 6, 1, 4, 0, 3, 6, 1, 4, 0],
      use7th: true,
      description: 'Bebop blues progression'
    },
    {
      name: 'Giant Steps',
      degrees: [0, 2, 4, 0, 5, 3, 0, 4, 2, 0],
      use7th: true,
      description: 'John Coltrane cycle progression'
    },
    {
      name: 'Turnaround',
      degrees: [2, 6, 1, 4],
      use7th: true,
      description: 'I-vi-ii-V turnaround'
    }
  ];

  /**
   * Get diatonic chords for a given key and scale
   */
  function getDiatonicChords(rootPitchClass, scaleType = 'major', use7th = false) {
    const scale = Utils.buildScale(rootPitchClass, scaleType);
    if (scale.length === 0) return [];

    const isMinor = scaleType.includes('minor') || scaleType === 'aeolian' || scaleType === 'dorian' || scaleType === 'phrygian';
    const diatonicTemplate = use7th
      ? (isMinor ? MINOR_DIATONIC.map(d => ({ ...d, intervals: [...d.intervals, (d.intervals[d.intervals.length - 1] + (d.quality === 'diminished' ? 3 : 4)) % 12] })) : MAJOR_DIATONIC_7TH)
      : (isMinor ? MINOR_DIATONIC : MAJOR_DIATONIC);

    const chords = [];
    for (let i = 0; i < scale.length; i++) {
      const root = scale[i];
      const template = diatonicTemplate[i % diatonicTemplate.length];
      const pitchClasses = template.intervals.map(interval => (root + interval) % 12);

      chords.push({
        degree: i,
        root: root,
        pitchClasses: pitchClasses,
        quality: template.quality,
        name: Utils.pitchClassName(root) + template.symbol,
        romanNumeral: toRomanNumeral(i, template.quality, isMinor)
      });
    }

    return chords;
  }

  /**
   * Convert degree number to Roman numeral
   */
  function toRomanNumeral(degree, quality, isMinor) {
    const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    let num = numerals[degree % 7];

    if (quality === 'minor' || quality === 'minor7' || quality === 'minorMaj7') {
      num = num.toLowerCase();
    } else if (quality === 'diminished' || quality === 'diminished7') {
      num = num.toLowerCase() + '°';
    } else if (quality === 'augmented' || quality === 'augmented7') {
      num = num + '+';
    }

    return num;
  }

  /**
   * Build a chord progression from scale degrees
   */
  function buildProgression(rootPitchClass, scaleType, degreeList, use7th = false) {
    const diatonic = getDiatonicChords(rootPitchClass, scaleType, use7th);
    return degreeList.map(deg => {
      const chord = diatonic[deg % diatonic.length];
      return chord ? { ...chord } : null;
    }).filter(Boolean);
  }

  /**
   * Get all common progressions for a key
   */
  function getCommonProgressions(rootPitchClass, scaleType = 'major') {
    return COMMON_PROGRESSIONS.map(prog => ({
      name: prog.name,
      description: prog.description,
      chords: buildProgression(rootPitchClass, scaleType, prog.degrees)
    }));
  }

  /**
   * Get jazz progressions for a key
   */
  function getJazzProgressions(rootPitchClass) {
    return JAZZ_PROGRESSIONS.map(prog => ({
      name: prog.name,
      description: prog.description,
      chords: buildProgression(rootPitchClass, 'major', prog.degrees, prog.use7th)
    }));
  }

  /**
   * Suggest next chords based on current chord and key
   */
  function suggestNextChords(currentRoot, currentQuality, keyRoot, scaleType) {
    const diatonic = getDiatonicChords(keyRoot, scaleType);
    const suggestions = [];

    for (const chord of diatonic) {
      const cost = Utils.voiceLeadingCost(
        Utils.getChordPitchClasses(currentRoot, currentQuality),
        chord.pitchClasses
      );

      // Score: lower voice leading cost = better, plus some harmonic weight
      let score = 100 - cost * 5;

      // Bonus for common resolutions
      const currentDegree = Utils.buildScale(keyRoot, scaleType).indexOf(currentRoot);
      const nextDegree = chord.degree;

      // V -> I resolution bonus
      if (currentDegree === 4 && nextDegree === 0) score += 30;
      // ii -> V
      if (currentDegree === 1 && nextDegree === 4) score += 20;
      // IV -> V
      if (currentDegree === 3 && nextDegree === 4) score += 15;
      // vi -> IV
      if (currentDegree === 5 && nextDegree === 3) score += 10;
      // iii -> vi
      if (currentDegree === 2 && nextDegree === 5) score += 10;

      suggestions.push({
        chord: chord,
        score: score,
        voiceLeadingCost: cost
      });
    }

    // Sort by score descending
    suggestions.sort((a, b) => b.score - a.score);
    return suggestions.slice(0, 4);
  }

  /**
   * Optimize voice leading between two chord progressions
   */
  function optimizeVoiceLeading(progression) {
    if (progression.length < 2) return progression;

    const optimized = [progression[0]];

    for (let i = 1; i < progression.length; i++) {
      const prev = optimized[optimized.length - 1];
      const curr = progression[i];

      // Try different inversions to minimize voice leading
      let bestInversion = 0;
      let bestCost = Infinity;

      for (let inversion = 0; inversion < curr.pitchClasses.length; inversion++) {
        const inverted = [...curr.pitchClasses];
        // Rotate for inversion
        for (let j = 0; j < inversion; j++) {
          inverted.push(inverted.shift() + 12);
        }

        const cost = Utils.voiceLeadingCost(prev.pitchClasses, inverted);
        if (cost < bestCost) {
          bestCost = cost;
          bestInversion = inversion;
        }
      }

      optimized.push({
        ...curr,
        inversion: bestInversion,
        voiceLeadingCost: bestCost
      });
    }

    return optimized;
  }

  /**
   * Get chord tension score (0 = stable, higher = more tense)
   */
  function getTensionScore(pitchClasses, keyRoot, scaleType) {
    let tension = 0;
    const scale = Utils.buildScale(keyRoot, scaleType);

    for (const pc of pitchClasses) {
      if (!scale.includes(pc)) {
        tension += 3; // Non-scale tone
      }
    }

    // Add dissonance
    tension += Utils.dissonanceScore(pitchClasses) * 0.5;

    // Tritone bonus
    for (let i = 0; i < pitchClasses.length; i++) {
      for (let j = i + 1; j < pitchClasses.length; j++) {
        const interval = ((pitchClasses[j] - pitchClasses[i]) + 12) % 12;
        if (interval === 6) tension += 5; // Tritone
      }
    }

    return tension;
  }

  /**
   * Get scale degree names
   */
  function getScaleDegreeNames(scaleType) {
    const isMinor = scaleType.includes('minor') || scaleType === 'aeolian' || scaleType === 'dorian' || scaleType === 'phrygian';
    return isMinor
      ? ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']
      : ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  }

  return {
    getDiatonicChords,
    buildProgression,
    getCommonProgressions,
    getJazzProgressions,
    suggestNextChords,
    optimizeVoiceLeading,
    getTensionScore,
    getScaleDegreeNames,
    COMMON_PROGRESSIONS,
    JAZZ_PROGRESSIONS
  };
})();
