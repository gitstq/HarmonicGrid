/**
 * HarmonicGrid - MIDI Export
 * Generate MIDI files (Format 0 and Format 1) from sequencer patterns
 */

const MidiExport = (() => {
  'use strict';

  // MIDI constants
  const HEADER_CHUNK = 0x4D546864; // MThd
  const TRACK_CHUNK = 0x4D54726B; // MTrk
  const FORMAT_0 = 0;
  const FORMAT_1 = 1;
  const PPQ = 480; // Pulses per quarter note

  /**
   * Write a variable-length quantity (VLQ)
   */
  function writeVLQ(value) {
    const bytes = [];
    let v = value & 0x7F;
    bytes.unshift(v);
    value >>= 7;
    while (value > 0) {
      v = (value & 0x7F) | 0x80;
      bytes.unshift(v);
      value >>= 7;
    }
    return bytes;
  }

  /**
   * Write a 16-bit big-endian value
   */
  function write16(value) {
    return [(value >> 8) & 0xFF, value & 0xFF];
  }

  /**
   * Write a 32-bit big-endian value
   */
  function write32(value) {
    return [
      (value >> 24) & 0xFF,
      (value >> 16) & 0xFF,
      (value >> 8) & 0xFF,
      value & 0xFF
    ];
  }

  /**
   * Write a string as ASCII bytes
   */
  function writeString(str) {
    return Array.from(str).map(c => c.charCodeAt(0));
  }

  /**
   * Create a MIDI track from note events
   */
  function createTrack(events) {
    // Sort events by absolute tick time
    events.sort((a, b) => a.tick - b.tick);

    const trackData = [];

    // Track name meta event
    const name = 'HarmonicGrid';
    trackData.push(0x00); // delta time
    trackData.push(0xFF, 0x03); // meta event: track name
    trackData.push(...writeVLQ(name.length));
    trackData.push(...writeString(name));

    // Tempo meta event (120 BPM = 500000 microseconds per beat)
    trackData.push(0x00); // delta time
    trackData.push(0xFF, 0x51, 0x03);
    const tempo = Math.round(60000000 / 120); // Will be adjusted per BPM
    trackData.push((tempo >> 16) & 0xFF, (tempo >> 8) & 0xFF, tempo & 0xFF);

    // Write note events
    let lastTick = 0;
    for (const event of events) {
      const delta = event.tick - lastTick;
      lastTick = event.tick;

      trackData.push(...writeVLQ(delta));

      if (event.type === 'noteOn') {
        trackData.push(0x90 | (event.channel & 0x0F));
        trackData.push(event.note & 0x7F);
        trackData.push(event.velocity & 0x7F);
      } else if (event.type === 'noteOff') {
        trackData.push(0x80 | (event.channel & 0x0F));
        trackData.push(event.note & 0x7F);
        trackData.push(0x00);
      }
    }

    // End of track
    trackData.push(0x00, 0xFF, 0x2F, 0x00);

    // Build track chunk
    const chunk = [
      ...write32(TRACK_CHUNK),
      ...write32(trackData.length),
      ...trackData
    ];

    return chunk;
  }

  /**
   * Convert sequencer data to MIDI events
   */
  function sequencerToEvents(sequencerData) {
    const events = [];
    const ticksPerStep = PPQ / 4; // 16th notes
    const bpm = sequencerData.bpm || 120;

    for (let t = 0; t < sequencerData.tracks.length; t++) {
      const track = sequencerData.tracks[t];
      if (track.muted) continue;

      const channel = t; // Each track on its own channel

      for (let s = 0; s < track.steps.length; s++) {
        const step = track.steps[s];
        if (!step.active) continue;

        const startTick = s * ticksPerStep;
        const duration = ticksPerStep * 2; // 8th note duration by default

        if (t === 1 && step.pitchClasses && step.pitchClasses.length > 0) {
          // Chord track
          for (const pc of step.pitchClasses) {
            const midi = pc + (track.octave + 1) * 12;
            events.push({
              type: 'noteOn',
              tick: startTick,
              note: midi,
              velocity: step.velocity,
              channel: channel
            });
            events.push({
              type: 'noteOff',
              tick: startTick + duration,
              note: midi,
              velocity: 0,
              channel: channel
            });
          }
        } else {
          events.push({
            type: 'noteOn',
            tick: startTick,
            note: step.note,
            velocity: step.velocity,
            channel: channel
          });
          events.push({
            type: 'noteOff',
            tick: startTick + duration,
            note: step.note,
            velocity: 0,
            channel: channel
          });
        }
      }
    }

    return { events, bpm };
  }

  /**
   * Generate MIDI file as ArrayBuffer (Format 0 - single track)
   */
  function generateFormat0(sequencerData) {
    const { events, bpm } = sequencerToEvents(sequencerData);
    const track = createTrack(events);

    // Fix tempo in track
    const tempo = Math.round(60000000 / bpm);
    // Find the tempo bytes in the track and replace them
    const tempoIdx = track.indexOf(0x51); // tempo meta event marker
    if (tempoIdx !== -1 && track[tempoIdx - 1] === 0xFF) {
      track[tempoIdx + 1] = (tempo >> 16) & 0xFF;
      track[tempoIdx + 2] = (tempo >> 8) & 0xFF;
      track[tempoIdx + 3] = tempo & 0xFF;
    }

    // Build file
    const file = [
      // Header chunk
      ...write32(HEADER_CHUNK),
      ...write32(6), // header length
      ...write16(FORMAT_0),
      ...write16(1), // 1 track
      ...write16(PPQ),
      // Track
      ...track
    ];

    return new Uint8Array(file).buffer;
  }

  /**
   * Generate MIDI file as ArrayBuffer (Format 1 - multi track)
   */
  function generateFormat1(sequencerData) {
    const { events, bpm } = sequencerToEvents(sequencerData);
    const numTracks = sequencerData.tracks.filter(t => !t.muted).length || 1;

    // Split events by channel/track
    const trackEvents = {};
    for (const event of events) {
      if (!trackEvents[event.channel]) trackEvents[event.channel] = [];
      trackEvents[event.channel].push(event);
    }

    // Create tempo track
    const tempoTrackData = [];
    tempoTrackData.push(0x00, 0xFF, 0x03, ...writeVLQ(4), ...writeString('Tempo'));
    tempoTrackData.push(0x00, 0xFF, 0x51, 0x03);
    const tempo = Math.round(60000000 / bpm);
    tempoTrackData.push((tempo >> 16) & 0xFF, (tempo >> 8) & 0xFF, tempo & 0xFF);
    tempoTrackData.push(0x00, 0xFF, 0x2F, 0x00);

    const tempoTrack = [
      ...write32(TRACK_CHUNK),
      ...write32(tempoTrackData.length),
      ...tempoTrackData
    ];

    // Create note tracks
    const noteTracks = Object.values(trackEvents).map((evts, idx) => {
      return createTrack(evts);
    });

    // Build file
    const file = [
      ...write32(HEADER_CHUNK),
      ...write32(6),
      ...write16(FORMAT_1),
      ...write16(1 + noteTracks.length), // tempo track + note tracks
      ...write16(PPQ),
      ...tempoTrack,
      ...noteTracks.flat()
    ];

    return new Uint8Array(file).buffer;
  }

  /**
   * Export and download MIDI file
   */
  function exportMidi(sequencerData, format = 0, filename = 'harmonicgrid') {
    const buffer = format === 0
      ? generateFormat0(sequencerData)
      : generateFormat1(sequencerData);

    downloadBlob(
      new Blob([buffer], { type: 'audio/midi' }),
      `${filename}.mid`
    );
  }

  /**
   * Download a Blob as a file
   */
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    generateFormat0,
    generateFormat1,
    exportMidi,
    downloadBlob
  };
})();
