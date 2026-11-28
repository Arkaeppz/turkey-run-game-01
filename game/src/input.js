// Keyboard + mouse input. One action bit per press (edge-triggered), plus a
// held-direction read each frame, so a tap and a hold never blur together.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_HIDE = 4;
export const ACTION_SPRINT = 8;
export const ACTION_CONFIRM = 16;
export const ACTION_PAUSE = 32;

export function createInput(canvas) {
  let actions = 0;
  let sprintHeld = false;
  let slideHeld = false;
  let pointerX = 0;
  let pointerY = 0;

  function press(bit) {
    actions |= bit;
  }

  function onKeyDown(event) {
    if (event.repeat) {
      if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') sprintHeld = true;
      if (event.code === 'ArrowDown' || event.code === 'KeyS') slideHeld = true;
      return;
    }
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        press(ACTION_JUMP | ACTION_CONFIRM);
        event.preventDefault();
        break;
      case 'ArrowDown':
      case 'KeyS':
        slideHeld = true;
        press(ACTION_SLIDE);
        event.preventDefault();
        break;
      case 'KeyH':
        press(ACTION_HIDE);
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        sprintHeld = true;
        press(ACTION_SPRINT);
        break;
      case 'Enter':
        press(ACTION_CONFIRM);
        break;
      case 'KeyP':
      case 'Escape':
        press(ACTION_PAUSE);
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') sprintHeld = false;
    if (event.code === 'ArrowDown' || event.code === 'KeyS') slideHeld = false;
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    pointerX = event.clientX - rect.left;
    pointerY = event.clientY - rect.top;
    press(ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    get sprintHeld() {
      return sprintHeld;
    },
    get slideHeld() {
      return slideHeld;
    },
    pointer() {
      return { x: pointerX, y: pointerY };
    },
  };
}
