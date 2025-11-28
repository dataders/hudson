# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Flappy Bird clone game where the player controls a dinosaur instead of a bird. The dinosaur must navigate through obstacles by jumping/flying, following the classic Flappy Bird gameplay mechanics.

## Development Commands

### Running the Game
Open `index.html` in a web browser:
```bash
# On macOS
open index.html

# Or use a simple HTTP server (recommended for development)
python3 -m http.server 8000
# Then visit http://localhost:8000
```

### Testing Changes
Simply refresh the browser after making changes to `game.js`, `style.css`, or `index.html`.

## Architecture

### File Structure
- `index.html` - Main HTML file with canvas element and game container
- `game.js` - Core game logic and rendering
- `style.css` - Styling for the game interface

### Game Architecture

**Game Loop** (`game.js`):
- Uses `requestAnimationFrame` for smooth 60 FPS rendering
- Separates update logic from rendering logic
- `update()` - handles game state, physics, collision detection
- `draw()` - renders all game objects to canvas

**Core Objects**:
- `dino` - Player character with position, velocity, and jump mechanics
  - Gravity constant: `0.35` (balanced for smooth gameplay)
  - Jump strength: `-7.5`
  - Rendered as simple rectangles with basic detail

- `Obstacle` class - Generates pipe-like obstacles
  - Scrolls from right to left at constant speed (`3` pixels/frame)
  - Random gap positioning for variety
  - Gap size: `150` pixels
  - Collision detection using bounding box algorithm

**Game State**:
- `playing` - boolean indicating if game is active
- `score` - increases when dinosaur passes an obstacle
- `highScore` - persisted in localStorage, tracks best score across sessions
- `frameCount` - used for obstacle generation timing

**Canvas Size**: 800x600 pixels (optimized for desktop viewing)

**Physics**:
- Simple gravity simulation with velocity and acceleration
- Dinosaur velocity increases by `GRAVITY` each frame
- Jump resets velocity to negative value (upward movement)
- Bounds checking prevents dinosaur from leaving canvas

**Controls**:
- SPACE key or mouse click to jump
- Same inputs restart game when game over
