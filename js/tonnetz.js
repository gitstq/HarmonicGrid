/**
 * HarmonicGrid - Tonnetz Grid
 * Interactive hexagonal grid showing pitch class relationships
 * Horizontal axis = Perfect Fifth (7 semitones)
 * Vertical axis = Major Third (4 semitones)
 * Diagonal axis = Minor Third (3 semitones)
 */

const Tonnetz = (() => {
  'use strict';

  let canvas = null;
  let ctx = null;
  let hexSize = 38;
  let offsetX = 0;
  let offsetY = 0;

  // Grid state
  const cells = new Map(); // key: "q,r" -> { pitchClass, q, r }
  const selectedNotes = new Set(); // pitch classes currently selected
  let hoveredCell = null;
  let isDragging = false;
  let dragStart = null;

  // Callbacks
  let onNoteSelect = null;
  let onNotePlay = null;

  // Display settings
  let showScaleOverlay = false;
  let scaleRoot = 0;
  let scaleType = 'major';

  // Animation
  let animationFrame = null;
  let activeAnimations = new Map(); // pitchClass -> { startTime, duration }

  // Default octave for playback
  let baseOctave = 4;

  /**
   * Initialize the Tonnetz grid
   */
  function init(canvasElement) {
    canvas = canvasElement;
    ctx = canvas.getContext('2d');

    buildGrid();
    setupEvents();
    resize();
    startRenderLoop();

    return { cells, selectedNotes };
  }

  /**
   * Build the Tonnetz grid data
   * In the Tonnetz:
   *   Horizontal neighbor = Perfect Fifth (+7 semitones)
   *   Upper-right neighbor = Major Third (+4 semitones)
   *   Lower-right neighbor = Minor Third (+3 semitones)
   *
   * We use axial coordinates (q, r) where:
   *   Moving right (q+1): +7 semitones (P5)
   *   Moving up-right (q+1, r-1): +4 semitones (M3)
   *   Moving down-right (q, r+1): +3 semitones (m3)
   */
  function buildGrid() {
    cells.clear();

    // Generate a grid large enough to cover all 12 pitch classes
    // We need at least a 4x4 area to get all 12 pitch classes
    const range = 4;

    // Start with C at (0, 0)
    // Pitch class at (q, r) = (7*q + 4*r) mod 12
    // But we need to be careful about the mapping
    // Using the standard Tonnetz layout:
    //   (q, r) -> pitchClass = (7*q + 4*r) mod 12
    // This gives us:
    //   (0,0)=C, (1,0)=G, (2,0)=D, (3,0)=A
    //   (0,1)=E, (1,1)=B, (2,1)=F#, (3,1)=C#
    //   (0,2)=Ab, (1,2)=Eb, (2,2)=Bb, (3,2)=F
    //   (0,3)=C(dup), etc.

    for (let q = -1; q <= range + 1; q++) {
      for (let r = -1; r <= range + 1; r++) {
        const pc = ((7 * q + 4 * r) % 12 + 12) % 12;
        const key = `${q},${r}`;
        cells.set(key, { pitchClass: pc, q, r });
      }
    }
  }

  /**
   * Setup mouse/touch event handlers
   */
  function setupEvents() {
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('dblclick', onDoubleClick);

    // Touch support
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
  }

  /**
   * Handle window resize
   */
  function resize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);

    // Center the grid
    offsetX = rect.width / 2;
    offsetY = rect.height / 2;
  }

  /**
   * Convert screen coordinates to hex cell
   */
  function screenToHex(screenX, screenY) {
    const x = screenX - offsetX;
    const y = screenY - offsetY;
    return Utils.pixelToHex(x, y, hexSize);
  }

  /**
   * Get cell at screen coordinates
   */
  function getCellAt(screenX, screenY) {
    const hex = screenToHex(screenX, screenY);
    const key = `${hex.q},${hex.r}`;
    return cells.get(key) || null;
  }

  // Event handlers
  function onMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cell = getCellAt(x, y);

    if (cell) {
      isDragging = true;
      dragStart = { x, y, cell };
      toggleNote(cell.pitchClass);
    }
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    hoveredCell = getCellAt(x, y);
    canvas.style.cursor = hoveredCell ? 'pointer' : 'default';
  }

  function onMouseUp(e) {
    isDragging = false;
    dragStart = null;
  }

  function onMouseLeave() {
    hoveredCell = null;
    isDragging = false;
    dragStart = null;
  }

  function onWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -2 : 2;
    hexSize = Utils.clamp(hexSize + delta, 20, 80);
  }

  function onDoubleClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cell = getCellAt(x, y);
    if (cell) {
      // Play the note
      playNote(cell.pitchClass);
    }
  }

  function onTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    const cell = getCellAt(x, y);
    if (cell) {
      isDragging = true;
      toggleNote(cell.pitchClass);
    }
  }

  function onTouchMove(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    hoveredCell = getCellAt(x, y);
  }

  function onTouchEnd(e) {
    isDragging = false;
    hoveredCell = null;
  }

  /**
   * Toggle a pitch class selection
   */
  function toggleNote(pitchClass) {
    if (selectedNotes.has(pitchClass)) {
      selectedNotes.delete(pitchClass);
    } else {
      selectedNotes.add(pitchClass);
      playNote(pitchClass);
      // Add animation
      activeAnimations.set(pitchClass, {
        startTime: performance.now(),
        duration: 400
      });
    }
    if (onNoteSelect) {
      onNoteSelect([...selectedNotes]);
    }
  }

  /**
   * Play a pitch class note
   */
  function playNote(pitchClass, octave) {
    const oct = octave || baseOctave;
    const midi = Utils.noteToMidi(Utils.pitchClassName(pitchClass), oct);
    AudioEngine.playNote(midi, 0.5, 0.7);
    if (onNotePlay) {
      onNotePlay(pitchClass, midi);
    }
  }

  /**
   * Clear all selected notes
   */
  function clearSelection() {
    selectedNotes.clear();
    if (onNoteSelect) {
      onNoteSelect([]);
    }
  }

  /**
   * Set scale overlay
   */
  function setScale(root, type) {
    scaleRoot = root;
    scaleType = type;
    showScaleOverlay = true;
  }

  /**
   * Get the currently identified chord
   */
  function getCurrentChord() {
    if (selectedNotes.size === 0) return null;
    return Utils.identifyChord([...selectedNotes]);
  }

  /**
   * Neo-Riemannian transformation: Parallel (P)
   * Major <-> Minor (change the third)
   */
  function transformParallel() {
    if (selectedNotes.size === 0) return;
    const chord = getCurrentChord();
    if (!chord) return;

    const newNotes = new Set();
    for (const pc of selectedNotes) {
      // In Parallel transformation, move the third by a semitone
      // For a triad: root stays, fifth stays, third moves by 1 semitone
      const intervalFromRoot = ((pc - chord.root) + 12) % 12;
      if (intervalFromRoot === 4) {
        // Major third -> minor third
        newNotes.add((chord.root + 3) % 12);
      } else if (intervalFromRoot === 3) {
        // Minor third -> major third
        newNotes.add((chord.root + 4) % 12);
      } else {
        newNotes.add(pc);
      }
    }

    selectedNotes.clear();
    newNotes.forEach(n => selectedNotes.add(n));
    playChordNotes();
    if (onNoteSelect) onNoteSelect([...selectedNotes]);
  }

  /**
   * Neo-Riemannian transformation: Relative (R)
   * Exchange the fifth and the root, keeping the third
   */
  function transformRelative() {
    if (selectedNotes.size === 0) return;
    const chord = getCurrentChord();
    if (!chord) return;

    const newNotes = new Set();
    for (const pc of selectedNotes) {
      const intervalFromRoot = ((pc - chord.root) + 12) % 12;
      if (intervalFromRoot === 0) {
        // Root becomes fifth (up a fourth from root)
        newNotes.add((chord.root + 5) % 12);
      } else if (intervalFromRoot === 7) {
        // Fifth becomes root (down a fourth)
        newNotes.add((chord.root + 9) % 12);
      } else {
        newNotes.add(pc);
      }
    }

    selectedNotes.clear();
    newNotes.forEach(n => selectedNotes.add(n));
    playChordNotes();
    if (onNoteSelect) onNoteSelect([...selectedNotes]);
  }

  /**
   * Neo-Riemannian transformation: Leading-tone (L)
   * Exchange the root and the third
   */
  function transformLeadingTone() {
    if (selectedNotes.size === 0) return;
    const chord = getCurrentChord();
    if (!chord) return;

    const newNotes = new Set();
    for (const pc of selectedNotes) {
      const intervalFromRoot = ((pc - chord.root) + 12) % 12;
      if (intervalFromRoot === 0) {
        // Root moves to leading tone (up a minor second)
        newNotes.add((chord.root + 11) % 12);
      } else if (intervalFromRoot === 4 || intervalFromRoot === 3) {
        // Third becomes new root
        newNotes.add(pc);
      } else {
        newNotes.add(pc);
      }
    }

    selectedNotes.clear();
    newNotes.forEach(n => selectedNotes.add(n));
    playChordNotes();
    if (onNoteSelect) onNoteSelect([...selectedNotes]);
  }

  /**
   * Play all currently selected notes as a chord
   */
  function playChordNotes() {
    for (const pc of selectedNotes) {
      const midi = Utils.noteToMidi(Utils.pitchClassName(pc), baseOctave);
      AudioEngine.playNote(midi, 0.8, 0.6);
      activeAnimations.set(pc, {
        startTime: performance.now(),
        duration: 400
      });
    }
  }

  /**
   * Main render loop
   */
  function startRenderLoop() {
    function render() {
      draw();
      animationFrame = requestAnimationFrame(render);
    }
    render();
  }

  /**
   * Draw the entire Tonnetz grid
   */
  function draw() {
    if (!ctx || !canvas) return;

    const w = canvas.width / window.devicePixelRatio;
    const h = canvas.height / window.devicePixelRatio;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Draw background
    ctx.fillStyle = '#0d0d24';
    ctx.fillRect(0, 0, w, h);

    // Draw connections between cells
    drawConnections();

    // Draw hexagons
    for (const [key, cell] of cells) {
      drawHexCell(cell);
    }

    // Clean up expired animations
    const now = performance.now();
    for (const [pc, anim] of activeAnimations) {
      if (now - anim.startTime > anim.duration) {
        activeAnimations.delete(pc);
      }
    }
  }

  /**
   * Draw connections (lines) between neighboring cells
   */
  function drawConnections() {
    ctx.lineWidth = 1;

    for (const [key, cell] of cells) {
      const pos = Utils.hexToPixel(cell.q, cell.r, hexSize);
      const cx = pos.x + offsetX;
      const cy = pos.y + offsetY;

      // Connect to right neighbor (P5 relationship)
      const rightKey = `${cell.q + 1},${cell.r}`;
      const rightCell = cells.get(rightKey);
      if (rightCell) {
        const rpos = Utils.hexToPixel(rightCell.q, rightCell.r, hexSize);
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.15)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(rpos.x + offsetX, rpos.y + offsetY);
        ctx.stroke();
      }

      // Connect to upper-right neighbor (M3 relationship)
      const urKey = `${cell.q + 1},${cell.r - 1}`;
      const urCell = cells.get(urKey);
      if (urCell) {
        const rpos = Utils.hexToPixel(urCell.q, urCell.r, hexSize);
        ctx.strokeStyle = 'rgba(16, 172, 132, 0.15)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(rpos.x + offsetX, rpos.y + offsetY);
        ctx.stroke();
      }

      // Connect to lower-right neighbor (m3 relationship)
      const lrKey = `${cell.q},${cell.r + 1}`;
      const lrCell = cells.get(lrKey);
      if (lrCell) {
        const rpos = Utils.hexToPixel(lrCell.q, lrCell.r, hexSize);
        ctx.strokeStyle = 'rgba(255, 107, 107, 0.15)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(rpos.x + offsetX, rpos.y + offsetY);
        ctx.stroke();
      }
    }
  }

  /**
   * Draw a single hexagonal cell
   */
  function drawHexCell(cell) {
    const pos = Utils.hexToPixel(cell.q, cell.r, hexSize);
    const cx = pos.x + offsetX;
    const cy = pos.y + offsetY;
    const pc = cell.pitchClass;

    const isSelected = selectedNotes.has(pc);
    const isHovered = hoveredCell && hoveredCell.pitchClass === pc;
    const isInCurrentScale = showScaleOverlay && Utils.isInScale(pc, scaleRoot, scaleType);
    const isAnimating = activeAnimations.has(pc);

    const corners = Utils.hexCorners(cx, cy, hexSize - 2);
    const color = Utils.noteColor(pc);

    // Draw hexagon fill
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    for (let i = 1; i < corners.length; i++) {
      ctx.lineTo(corners[i].x, corners[i].y);
    }
    ctx.closePath();

    if (isSelected) {
      // Selected: bright fill with glow
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, hexSize);
      gradient.addColorStop(0, Utils.hexToRgba(color, 0.6));
      gradient.addColorStop(1, Utils.hexToRgba(color, 0.2));
      ctx.fillStyle = gradient;
      ctx.fill();

      // Glow effect
      ctx.shadowColor = color;
      ctx.shadowBlur = isAnimating ? 20 : 12;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (isHovered) {
      ctx.fillStyle = Utils.hexToRgba(color, 0.2);
      ctx.fill();
      ctx.strokeStyle = Utils.hexToRgba(color, 0.6);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (isInCurrentScale) {
      ctx.fillStyle = Utils.hexToRgba(color, 0.1);
      ctx.fill();
      ctx.strokeStyle = Utils.hexToRgba(color, 0.35);
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(20, 20, 50, 0.5)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(100, 100, 150, 0.2)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // Draw note name
    ctx.fillStyle = isSelected ? '#ffffff' : (isInCurrentScale ? Utils.hexToRgba(color, 0.9) : 'rgba(180, 180, 200, 0.6)');
    ctx.font = `${isSelected ? 'bold ' : ''}${hexSize > 30 ? 13 : 10}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Utils.pitchClassName(pc), cx, cy);

    // Animation pulse
    if (isAnimating) {
      const anim = activeAnimations.get(pc);
      const elapsed = performance.now() - anim.startTime;
      const progress = elapsed / anim.duration;
      if (progress < 1) {
        const radius = hexSize * (1 + progress * 0.5);
        const alpha = 1 - progress;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = Utils.hexToRgba(color, alpha * 0.5);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }

  /**
   * Set callbacks
   */
  function setOnNoteSelect(callback) { onNoteSelect = callback; }
  function setOnNotePlay(callback) { onNotePlay = callback; }

  /**
   * Set base octave
   */
  function setBaseOctave(octave) {
    baseOctave = Utils.clamp(octave, 1, 7);
  }

  /**
   * Destroy the Tonnetz
   */
  function destroy() {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }
  }

  return {
    init,
    resize,
    draw,
    toggleNote,
    clearSelection,
    setScale,
    getCurrentChord,
    transformParallel,
    transformRelative,
    transformLeadingTone,
    playChordNotes,
    playNote,
    setOnNoteSelect,
    setOnNotePlay,
    setBaseOctave,
    get selectedNotes() { return selectedNotes; },
    get cells() { return cells; },
    destroy
  };
})();
