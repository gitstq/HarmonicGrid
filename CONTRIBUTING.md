# Contributing to HarmonicGrid 🎵

Thank you for your interest in contributing to HarmonicGrid!

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/HarmonicGrid.git`
3. Open `index.html` in your browser — no build step needed!

## Development

This project uses **zero build tools**. Simply edit the files and refresh your browser.

### Project Structure

```
HarmonicGrid/
├── index.html          # Main HTML page
├── css/
│   └── style.css       # All styles
├── js/
│   ├── utils.js        # Music theory utilities
│   ├── audio-engine.js # Web Audio API synthesizer
│   ├── tonnetz.js      # Tonnetz hexagonal grid
│   ├── chord-engine.js # Chord progression engine
│   ├── sequencer.js    # Step sequencer
│   ├── midi-export.js  # MIDI file export
│   ├── wav-export.js   # WAV audio export
│   └── app.js          # Main application controller
├── manifest.json       # PWA manifest
├── sw.js               # Service Worker
└── README.md           # Documentation
```

## Pull Request Guidelines

1. Create a feature branch from `main`
2. Make your changes
3. Test in multiple browsers (Chrome, Firefox, Safari)
4. Ensure no console errors
5. Submit your PR with a clear description

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat: add new feature`
- `fix: resolve bug`
- `docs: update documentation`
- `style: format code`
- `refactor: restructure code`
- `perf: improve performance`

## Reporting Issues

Please include:
- Browser name and version
- Operating system
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable

## Code Style

- Use ES6+ JavaScript features
- Add comments for complex logic
- Keep functions focused and small
- Use meaningful variable names
