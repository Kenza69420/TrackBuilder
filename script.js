const state = {
  grid: [],
  gridSize: 20,
  selectedTool: 'grass',
  currentMapName: 'Nová mapa',
  isDrawing: false,
};

const menuScreen = document.getElementById('menu-screen');
const editorScreen = document.getElementById('editor-screen');
const gridContainer = document.getElementById('grid-container');
const currentMapNameEl = document.getElementById('current-map-name');
const mapNameInput = document.getElementById('map-name-input');
const gridSizeDisplay = document.getElementById('grid-size-display');
const gridSizeInput = document.getElementById('grid-size-input');
const loadModal = document.getElementById('load-modal');
const savedMapsList = document.getElementById('saved-maps-list');

function showScreen(name) {
  menuScreen.classList.remove('active');
  editorScreen.classList.remove('active');
  if (name === 'menu') menuScreen.classList.add('active');
  if (name === 'editor') editorScreen.classList.add('active');
}

function createEmptyGrid(size) {
  return Array.from({ length: size }, () => Array(size).fill('grass'));
}

function initGrid(size, existingData) {
  state.gridSize = size;
  state.grid = existingData || createEmptyGrid(size);
  renderGrid();
}

function renderGrid() {
  gridContainer.innerHTML = '';
  const size = state.gridSize;
  gridContainer.style.gridTemplateColumns = `repeat(${size}, 30px)`;
  gridContainer.style.gridTemplateRows = `repeat(${size}, 30px)`;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.dataset.row = r;
      tile.dataset.col = c;
      tile.dataset.type = state.grid[r][c];
      gridContainer.appendChild(tile);
    }
  }

  gridSizeDisplay.textContent = `${size} × ${size}`;
}

function paintTile(row, col) {
  state.grid[row][col] = state.selectedTool;
  const tile = gridContainer.querySelector(`.tile[data-row="${row}"][data-col="${col}"]`);
  if (tile) tile.dataset.type = state.selectedTool;
}

gridContainer.addEventListener('mousedown', (e) => {
  const tile = e.target.closest('.tile');
  if (!tile) return;
  state.isDrawing = true;
  paintTile(+tile.dataset.row, +tile.dataset.col);
});

gridContainer.addEventListener('mousemove', (e) => {
  if (!state.isDrawing) return;
  const tile = e.target.closest('.tile');
  if (!tile) return;
  paintTile(+tile.dataset.row, +tile.dataset.col);
});

document.addEventListener('mouseup', () => {
  state.isDrawing = false;
});

document.querySelectorAll('.tool-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.selectedTool = btn.dataset.tile;
  });
});

document.getElementById('btn-new-map').addEventListener('click', () => {
  state.currentMapName = 'Nová mapa';
  currentMapNameEl.textContent = state.currentMapName;
  mapNameInput.value = '';
  gridSizeInput.value = 20;
  initGrid(20);
  showScreen('editor');
});

document.getElementById('btn-back-menu').addEventListener('click', () => showScreen('menu'));

gridSizeInput.addEventListener('input', () => {
  gridSizeDisplay.textContent = `${gridSizeInput.value} × ${gridSizeInput.value}`;
});

document.getElementById('btn-resize-grid').addEventListener('click', () => {
  const newSize = +gridSizeInput.value;
  if (!confirm(`Změnit velikost gridu na ${newSize} × ${newSize}?`)) return;
  const newGrid = Array.from({ length: newSize }, (_, r) =>
    Array.from({ length: newSize }, (_, c) =>
      (state.grid[r] && state.grid[r][c]) ? state.grid[r][c] : 'grass'
    )
  );
  initGrid(newSize, newGrid);
});

showScreen('menu');
