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

const LS_KEY = 'trackbuilder_maps';

function getSavedMaps() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveMapToStorage(name, grid, size) {
  const maps = getSavedMaps();
  maps[name] = { name, grid, size, savedAt: new Date().toISOString() };
  localStorage.setItem(LS_KEY, JSON.stringify(maps));
}

function deleteMapFromStorage(name) {
  const maps = getSavedMaps();
  delete maps[name];
  localStorage.setItem(LS_KEY, JSON.stringify(maps));
}

document.getElementById('btn-save-map').addEventListener('click', () => {
  const name = mapNameInput.value.trim() || 'Nová mapa';
  state.currentMapName = name;
  currentMapNameEl.textContent = name;
  saveMapToStorage(name, state.grid, state.gridSize);
  mapNameInput.value = '';
  showToast(`Mapa "${name}" uložena!`);
});

document.getElementById('btn-clear-map').addEventListener('click', () => {
  if (!confirm('Opravdu vymazat celou mapu?')) return;
  state.grid = createEmptyGrid(state.gridSize);
  renderGrid();
});

document.getElementById('btn-load-map').addEventListener('click', openLoadModal);
document.getElementById('btn-close-modal').addEventListener('click', closeLoadModal);

loadModal.addEventListener('click', (e) => {
  if (e.target === loadModal) closeLoadModal();
});

function openLoadModal() {
  renderSavedMaps();
  loadModal.classList.remove('hidden');
}

function closeLoadModal() {
  loadModal.classList.add('hidden');
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('cs-CZ') + ' ' + d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderSavedMaps() {
  const maps = getSavedMaps();
  const entries = Object.values(maps).sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
  savedMapsList.innerHTML = '';

  if (entries.length === 0) {
    savedMapsList.innerHTML = '<p class="no-maps-msg">Žádné uložené mapy.</p>';
    return;
  }

  entries.forEach(map => {
    const item = document.createElement('div');
    item.className = 'map-item';
    item.innerHTML = `
      <div class="map-item-info">
        <div class="map-item-name">${escapeHtml(map.name)}</div>
        <div class="map-item-meta">${map.size}×${map.size} · ${formatDate(map.savedAt)}</div>
      </div>
      <div class="map-item-actions">
        <button class="btn-load-item" data-name="${escapeHtml(map.name)}">Načíst</button>
        <button class="btn-delete-item" data-name="${escapeHtml(map.name)}">✕</button>
      </div>
    `;
    savedMapsList.appendChild(item);
  });

  savedMapsList.querySelectorAll('.btn-load-item').forEach(btn => {
    btn.addEventListener('click', () => loadMapByName(btn.dataset.name));
  });

  savedMapsList.querySelectorAll('.btn-delete-item').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm(`Smazat mapu "${btn.dataset.name}"?`)) return;
      deleteMapFromStorage(btn.dataset.name);
      renderSavedMaps();
    });
  });
}

function loadMapByName(name) {
  const maps = getSavedMaps();
  const map = maps[name];
  if (!map) return;
  state.currentMapName = map.name;
  currentMapNameEl.textContent = map.name;
  mapNameInput.value = map.name;
  initGrid(map.size, map.grid);
  closeLoadModal();
  showScreen('editor');
}

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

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

document.getElementById('btn-export-map').addEventListener('click', () => {
  const name = state.currentMapName || 'mapa';
  const data = {
    name,
    size: state.gridSize,
    grid: state.grid,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.replace(/\s+/g, '_')}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('import-file-input').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!data.grid || !data.size) throw new Error('bad format');
      state.currentMapName = data.name || 'Importovaná mapa';
      currentMapNameEl.textContent = state.currentMapName;
      mapNameInput.value = state.currentMapName;
      initGrid(data.size, data.grid);
      closeLoadModal();
      showScreen('editor');
      showToast('Mapa importována!');
    } catch {
      alert('Chyba: Neplatný formát souboru.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

showScreen('menu');
