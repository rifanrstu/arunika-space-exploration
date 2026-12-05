// Input keyboard + mouse untuk ARUNIKA.

export function createInput() {
  const input = {
    up: false,
    left: false,
    right: false,
    scan: false,
    mouseX: 0,
    mouseY: 0,
    clicked: false,
  };
  const keyMap = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowDown: 'up',
    Space: 'scan',
  };
  window.addEventListener('keydown', (e) => {
    const field = keyMap[e.code];
    if (field) {
      input[field] = true;
      e.preventDefault();
    }
    if (e.code === 'Enter') input.clicked = true;
  });
  window.addEventListener('keyup', (e) => {
    const field = keyMap[e.code];
    if (field) input[field] = false;
  });
  window.addEventListener('mousemove', (e) => {
    const rect = document.getElementById('game').getBoundingClientRect();
    input.mouseX = e.clientX - rect.left;
    input.mouseY = e.clientY - rect.top;
  });
  window.addEventListener('mousedown', () => { input.clicked = true; });
  return input;
}
