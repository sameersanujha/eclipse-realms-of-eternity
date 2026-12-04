// ============================================================================
// ECLIPSE — hero-select screen logic
// ============================================================================

import { CLASSES } from './d_classes.js';
import { characterSVG, BG_SVG, TAGS } from './hs-art.js';

const STORAGE_KEY = 'eclipse.heroSelect.v2';

let selectedId = null;
let claimed = false;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (s && typeof s === 'object') {
      if (typeof s.selectedId === 'string') selectedId = s.selectedId;
      if (s.claimed === true) claimed = true;
    }
  } catch (e) { /* ignore */ }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ selectedId, claimed })); }
  catch (e) { /* ignore */ }
}

export function isClaimed() { return claimed; }
export function getSelectedId() { return selectedId; }

export function initHeroSelect(onClaim) {
  loadState();
  const root = document.getElementById('classSelect');
  if (!root) return;
  root.classList.add('hs');

  // backdrop
  const bg = document.createElement('div');
  bg.className = 'hs-bg';
  bg.innerHTML = BG_SVG;
  root.appendChild(bg);

  // grid of cards
  const grid = document.createElement('div');
  grid.id = 'classGrid';
  grid.className = 'hs-grid';
  root.appendChild(grid);

  for (const c of CLASSES) {
    const card = document.createElement('div');
    card.className = 'hs-card';
    card.dataset.id = c.id;
    if (c.secret) card.classList.add('secret');
    if (claimed && selectedId !== c.id) card.classList.add('locked');
    if (selectedId === c.id) card.classList.add('sel');
    card.innerHTML = `
      <div class="hs-art">${characterSVG(c)}</div>
      <div class="hs-plate">
        <div class="hs-name">${c.name}</div>
        <div class="hs-tags">${(TAGS[c.id] || []).map(t => `<span>${t}</span>`).join('')}</div>
      </div>
    `;
    card.addEventListener('mouseenter', () => card.classList.add('hovered'));
    card.addEventListener('mouseleave', () => card.classList.remove('hovered'));
    card.addEventListener('click', () => {
      if (claimed && selectedId !== c.id) return;
      selectedId = c.id;
      saveState();
      for (const el of grid.children) {
        el.classList.toggle('sel', el.dataset.id === c.id);
      }
      updateInfo(c);
    });
    grid.appendChild(card);
  }

  // info panel
  const info = document.createElement('div');
  info.id = 'hsInfoPanel';
  info.className = 'hs-info';
  root.appendChild(info);

  function updateInfo(c) {
    info.innerHTML = `
      <div class="hs-scroll">
        <h2>${c.name}</h2>
        <p class="hs-desc">${c.desc || ''}</p>
        <div class="hs-stats">
          ${(c.stats || []).map(s => `<div><span>${s.k}</span><b>${s.v}</b></div>`).join('')}
        </div>
      </div>
    `;
  }

  const initial = CLASSES.find(c => c.id === selectedId) || CLASSES[0];
  updateInfo(initial);

  // claim button
  const claimRow = document.createElement('div');
  claimRow.className = 'hs-claim-row';
  const btn = document.createElement('button');
  btn.className = 'hs-claim';
  btn.textContent = claimed ? 'Enter World' : 'Claim Hero';
  btn.addEventListener('click', () => {
    if (!selectedId) selectedId = CLASSES[0].id;
    claimed = true;
    saveState();
    btn.textContent = 'Enter World';
    for (const el of grid.children) {
      if (el.dataset.id !== selectedId) el.classList.add('locked');
    }
    if (typeof onClaim === 'function') onClaim(selectedId);
  });
  claimRow.appendChild(btn);
  root.appendChild(claimRow);
}
