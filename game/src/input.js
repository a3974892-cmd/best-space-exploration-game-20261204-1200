// Farlight Salvage: keyboard and mouse state. One place reads the keys so the
// game loop only asks "what is the player holding right now".

export function makeInput() {
  const keys = new Set();
  const input = {
    keys,
    clicked: false,
    clickX: 0,
    clickY: 0,
    // A key pressed since the last time the game asked (edge trigger).
    pressed: new Set(),
  };
  const code = (e) => e.code;
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(code(e));
    keys.add(code(e));
  });
  window.addEventListener('keyup', (e) => keys.delete(code(e)));
  window.addEventListener('blur', () => keys.clear());
  window.addEventListener('mousedown', (e) => {
    input.clicked = true;
    input.clickX = e.clientX;
    input.clickY = e.clientY;
  });
  return input;
}

// Thrust direction from WASD / arrows, -1..1 on each axis.
export function thrustDirection(input) {
  const k = input.keys;
  const x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
  const y = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0);
  return { x, y };
}

export function wasPressed(input, code) {
  const hit = input.pressed.has(code);
  input.pressed.delete(code);
  return hit;
}

export function endFrame(input) {
  input.pressed.clear();
  input.clicked = false;
}
