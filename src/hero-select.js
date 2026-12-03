// Hero select — the fanned "Claim your hero" carousel.
// Re-skins the existing class grid (src/ui.js) without touching the game logic:
// the cards keep their original click handlers, so picking a hero still works.
import { CLASSES } from './data.js';

const TAGS = {
  mage: ['Magic', 'Area Damage', 'Fragile'],
  druid: ['Nature', 'Support', 'Adaptive'],
  soldier: ['Melee', 'Tank', 'Simple'],
  skeleton: ['Melee', 'Lucky', 'Unbreakable'],
  necromancer: ['Magic', 'Summons', 'Support'],
  demon: ['Melee', 'Brute', 'Fearless'],
  spearman: ['Melee', 'Reach', 'Tactical'],
  archer: ['Ranged', 'Hunter', 'Precision'],
  healer: ['Support', 'Holy', 'Sustain'],
  assassin: ['Melee', 'Stealth', 'Burst'],
  paladin: ['Melee', 'Tank', 'Holy'],
  warlock: ['Magic', 'Ranged', 'Risk'],
  monk: ['Melee', 'Speed', 'Complex'],
  immortal: ['Secret', 'All', 'Impossible'],
};

const CSS = `
#classSelect.hs{
  position:relative; width:100%; height:100%; overflow:hidden; padding:6px 16px 12px;
  justify-content:center;
  background:
    radial-gradient(ellipse 78% 58% at 50% 44%, rgba(116,84,168,.20), rgba(5,5,9,0) 62%),
    radial-gradient(ellipse 66% 46% at 50% 112%, rgba(128,86,180,.28), rgba(5,5,9,0) 60%),
    radial-gradient(ellipse at 50% 22%, #16131f 0%, #08070c 58%, #05050a 100%);
}
#classSelect.hs::before{
  content:""; position:absolute; inset:0; pointer-events:none;
  background:
    radial-gradient(circle 330px at 50% 46%, transparent 58%, rgba(168,140,224,.10) 59%, transparent 61%),
    radial-gradient(circle 470px at 50% 46%, transparent 58%, rgba(168,140,224,.07) 59%, transparent 61%),
    radial-gradient(circle 640px at 50% 46%, transparent 58%, rgba(168,140,224,.05) 59%, transparent 61%),
    conic-gradient(from 210deg at 50% 46%, rgba(130,96,190,.10), rgba(0,0,0,0) 22%, rgba(130,96,190,.08) 48%, rgba(0,0,0,0) 72%, rgba(130,96,190,.10));
  filter: blur(6px);
  opacity:.85;
}
#classSelect.hs::after{
  content:""; position:absolute; inset:0; pointer-events:none;
  background:
    radial-gradient(circle at 20% 20%, rgba(190,160,240,.10), transparent 26%),
    radial-gradient(circle at 82% 30%, rgba(190,160,240,.08), transparent 30%),
    radial-gradient(circle at 30% 90%, rgba(190,160,240,.10), transparent 30%),
    radial-gradient(circle at 72% 88%, rgba(190,160,240,.09), transparent 28%);
  mix-blend-mode: screen;
}
#classSelect.hs .cs-head{padding-top:4px}
#classSelect.hs .cs-head h1{
  display:flex; align-items:center; justify-content:center; gap:clamp(8px,2vw,20px);
  font-family:Georgia,'Times New Roman',serif; font-weight:400; white-space:nowrap;
  font-size:clamp(16px,2.1vw,26px); letter-spacing:clamp(2.5px,.6vw,8px); color:#f0e5c6;
  text-shadow:0 2px 16px #000,0 0 34px rgba(240,220,170,.18);
}
#classSelect.hs .cs-head h1::before,
#classSelect.hs .cs-head h1::after{
  content:""; display:block; height:1px; width:min(210px,20vw);
  background:linear-gradient(90deg,transparent,rgba(216,196,150,.6),transparent);
}
#classSelect.hs .cs-head p{display:none}
#classSelect.hs .cs-head .seed-row{display:none}
#classSelect.hs .cs-foot .seed-row{
  display:flex; align-items:center; gap:8px; margin:0 0 0 10px;
  font-family:var(--mono); font-size:9px; letter-spacing:1.2px; color:#777264; opacity:.6;
}
#classSelect.hs .cs-foot .seed-row input{width:118px; padding:3px 6px; font-size:10px}
#classSelect.hs .cs-foot .seed-row .btn{padding:4px 9px; font-size:9px}
@media (max-width:900px){ #classSelect.hs .cs-foot .seed-row{display:none} }
#classSelect.hs .cs-head::after{
  content:"◆"; display:block; text-align:center; margin-top:7px;
  font-size:7px; color:rgba(216,196,150,.6);
}
#classSelect.hs .hs-stage{
  position:relative; width:100%; max-width:1440px; margin:0 auto;
  flex:0 0 auto; height:clamp(340px, 56vh, 505px); display:block;
}
#classSelect.hs .hs-card{
  position:absolute; left:50%; top:50%; width:298px; height:464px;
  padding:26px 22px 54px; display:flex; flex-direction:column; align-items:center;
  background:linear-gradient(180deg,#191722 0%,#0b0b11 46%,#07070b 100%);
  clip-path:polygon(0 0,100% 0,100% 79%,50% 100%,0 79%);
  box-shadow:inset 0 0 0 1px rgba(206,184,136,.18),0 34px 70px rgba(0,0,0,.7);
  border:0; border-radius:0;
  transition:transform .5s cubic-bezier(.2,.8,.25,1),opacity .35s ease,filter .35s ease,box-shadow .35s ease;
  will-change:transform;
}
#classSelect.hs .hs-card:hover{transform:none;box-shadow:inset 0 0 0 1px rgba(206,184,136,.28),0 34px 70px rgba(0,0,0,.7)}
#classSelect.hs .hs-card .hs-crown{
  width:74px; height:20px; flex:none;
  clip-path:polygon(0 100%,6% 32%,27% 62%,50% 0,73% 62%,94% 32%,100% 100%);
  background:linear-gradient(180deg,#efe0b4,#9c854e 40%,#191722 41%,#0b0b11);
  filter:drop-shadow(0 2px 6px rgba(0,0,0,.8));
  opacity:.9;
}
#classSelect.hs .hs-medal{
  width:132px; height:132px; margin-top:10px; flex:none; border-radius:50%;
  display:grid; place-items:center; position:relative; overflow:hidden;
  background:radial-gradient(circle at 50% 32%,#211e2b,#0a0a10 72%);
  box-shadow:0 0 0 1px rgba(206,184,136,.4),0 0 0 6px #0b0b10,0 0 0 7px rgba(206,184,136,.22),inset 0 0 30px #000;
  transition:box-shadow .35s ease;
}
#classSelect.hs .hs-medal::before{
  content:""; position:absolute; inset:-40%;
  background:radial-gradient(circle at 30% 20%,rgba(190,160,240,.22),transparent 42%),
             radial-gradient(circle at 72% 78%,rgba(190,160,240,.16),transparent 40%);
  filter:blur(8px);
}
#classSelect.hs .hs-medal span{font-size:56px;line-height:1;filter:drop-shadow(0 6px 12px #000);position:relative}
#classSelect.hs .hs-name{
  margin-top:16px; font-family:Georgia,'Times New Roman',serif; font-weight:400;
  font-size:22px; letter-spacing:3px; text-transform:uppercase; text-align:center;
  text-shadow:0 2px 12px #000,0 0 30px rgba(0,0,0,.9);
}
#classSelect.hs .hs-desc{
  margin-top:9px; max-width:226px; max-height:64px; overflow:hidden;
  text-align:center; font-size:11.5px; line-height:1.55; color:#8e8878;
}
#classSelect.hs .hs-tags{
  margin-top:auto; padding-bottom:26px; display:flex; flex-direction:column; gap:6px; width:176px;
}
#classSelect.hs .hs-tag{
  padding:5px 8px; text-align:center; font-size:10px; letter-spacing:1.6px;
  text-transform:uppercase; color:#c7c0ac;
  background:linear-gradient(180deg,rgba(28,27,36,.96),rgba(11,11,16,.96));
  border:1px solid rgba(200,184,140,.20);
  box-shadow:0 2px 8px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.035);
}
#classSelect.hs .hs-card::after{
  content:""; position:absolute; inset:9px; pointer-events:none;
  clip-path:polygon(0 0,100% 0,100% 79.6%,50% 98.4%,0 79.6%);
  border:1px solid rgba(206,184,136,.13);
}
#classSelect.hs .hs-card.sel{
  box-shadow:inset 0 0 0 1px rgba(240,215,150,.55),0 36px 90px rgba(0,0,0,.8),0 0 70px rgba(150,110,210,.25);
}
#classSelect.hs .hs-card.sel .hs-medal{
  box-shadow:0 0 0 1px #e8d29a,0 0 0 6px #0b0b10,0 0 0 7px rgba(232,210,154,.6),0 0 40px rgba(150,110,210,.4),inset 0 0 30px #000;
}
#classSelect.hs .hs-card.locked{filter:grayscale(.65) brightness(.72)}
#classSelect.hs .hs-seal{
  position:absolute; top:20%; right:20px; writing-mode:vertical-rl;
  padding:7px 3px; font-family:var(--mono); font-size:8px; letter-spacing:3px;
  color:#c49a62; border:1px solid rgba(196,154,98,.38); background:rgba(10,8,6,.6);
}
#classSelect.hs .hs-corner{
  position:absolute; width:24px; height:24px; pointer-events:none;
  border-color:rgba(200,178,132,.34); border-style:solid; border-width:0;
}
#classSelect.hs .hs-corner.tl{top:14px;left:14px;border-top-width:1px;border-left-width:1px}
#classSelect.hs .hs-corner.tr{top:14px;right:14px;border-top-width:1px;border-right-width:1px}
#classSelect.hs .hs-corner.bl{bottom:22%;left:16px;border-bottom-width:1px;border-left-width:1px;transform:rotate(-22deg)}
#classSelect.hs .hs-corner.br{bottom:22%;right:16px;border-bottom-width:1px;border-right-width:1px;transform:rotate(22deg)}
#classSelect.hs .hs-controls{
  display:flex; align-items:center; justify-content:center; gap:clamp(8px,2vw,26px);
  width:100%; padding:2px 0 4px;
}
#classSelect.hs .hs-arrow{
  all:unset; cursor:pointer; padding:6px 16px; line-height:1;
  font-size:38px; color:#cfc3a1; opacity:.75;
  text-shadow:0 2px 12px #000;
  transition:transform .15s ease,opacity .15s ease,color .15s ease;
}
#classSelect.hs .hs-arrow:hover{opacity:1; color:#f2e4bc; transform:scale(1.14)}
#classSelect.hs .hs-claim{
  all:unset; box-sizing:border-box; text-align:center; cursor:pointer;
  min-width:min(352px,72vw); padding:15px 30px;
  font-family:Georgia,'Times New Roman',serif; font-size:clamp(15px,1.6vw,19px); letter-spacing:clamp(2px,.4vw,3px);
  text-transform:uppercase; color:#efe3c2;
  background:linear-gradient(180deg,#2c1838 0%,#1c1024 48%,#120b18 100%);
  border:1px solid rgba(198,170,112,.55);
  box-shadow:0 0 0 4px #06060a,0 0 0 5px rgba(198,170,112,.32),0 16px 44px rgba(0,0,0,.75),inset 0 0 30px rgba(150,100,205,.18);
  transition:filter .15s ease,box-shadow .2s ease;
}
#classSelect.hs .hs-claim:hover{filter:brightness(1.25)}
#classSelect.hs .hs-claim:disabled{opacity:.4; cursor:default; filter:none}
#classSelect.hs .cs-foot{max-width:1440px; padding-top:6px}
#classSelect.hs .cs-detail{display:none}
#classSelect.hs #btnStart{display:none}
#classSelect.hs .cs-foot .btn{font-size:9px; padding:5px 12px; letter-spacing:1.6px; opacity:.7}
#classSelect.hs .cs-foot .btn:hover{opacity:1}
#classSelect.hs .seed-row{
  margin-top:2px; gap:8px; font-size:9px; letter-spacing:1.2px;
  color:#777264; opacity:.65;
}
#classSelect.hs .seed-row input{font-size:10px; padding:3px 6px; max-width:150px}
@media (max-width:1100px),(max-height:760px){
  #classSelect.hs .hs-card{width:252px;height:404px;padding:20px 16px 46px}
  #classSelect.hs .hs-medal{width:106px;height:106px}
  #classSelect.hs .hs-medal span{font-size:44px}
  #classSelect.hs .hs-name{font-size:18px;letter-spacing:2px}
  #classSelect.hs .hs-desc{font-size:10.5px;max-height:54px;max-width:196px}
  #classSelect.hs .hs-tags{width:154px;padding-bottom:18px}
  #classSelect.hs .hs-tag{font-size:9px;padding:4px 6px}
  #classSelect.hs .hs-claim{min-width:250px;font-size:16px;padding:11px 20px}
  #classSelect.hs .hs-arrow{font-size:30px;padding:4px 10px}
  #classSelect.hs .hs-stage{height:clamp(310px, 52vh, 430px)}
}
`;

const style = document.createElement('style');
style.id = 'hero-select-style';
style.textContent = CSS;
document.head.appendChild(style);

const { UI } = await import('./ui.js');

function tagsFor(c) {
  const tags = TAGS[c.id];
  if (tags) return tags;
  return [c.role, 'Simple', 'Melee'];
}

function context() {
  const root = document.getElementById('classSelect');
  const grid = root && root.querySelector('.class-grid');
  return root && grid ? { root, grid, cards: [...grid.children] } : null;
}

function layout() {
  const ctx = context();
  if (!ctx) return;
  const ui = ctx.root.__hsUi;
  const { cards } = ctx;
  const active = Math.max(0, Math.min(cards.length - 1, ui._hsIdx || 0));
  const spread = window.innerWidth < 560 ? window.innerWidth * 0.55 : Math.max(200, Math.min(330, window.innerWidth * 0.215));
  cards.forEach((card, i) => {
    const d = Math.max(-3, Math.min(3, i - active));
    const ad = Math.abs(d);
    card.style.zIndex = String(60 - ad);
    if (ad === 0) card.style.transform = 'translate(-50%,-50%) translateX(0) rotate(0deg) scale(1)';
    else if (ad === 1) card.style.transform = `translate(-50%,-50%) translateX(${d * spread}px) rotate(${d * 8}deg) scale(.82)`;
    else if (ad === 2) card.style.transform = `translate(-50%,-50%) translateX(${d * spread * 1.82}px) rotate(${d * 12}deg) scale(.7)`;
    else card.style.transform = `translate(-50%,-50%) translateX(${d * spread * 2.7}px) rotate(${d * 14}deg) scale(.55)`;
    card.style.opacity = ad === 0 ? '1' : ad === 1 ? '.94' : ad === 2 ? '.86' : '0';
    card.style.filter = `${card.classList.contains('locked') ? 'grayscale(.65) brightness(.72)' : ad === 0 ? 'brightness(1)' : ad === 1 ? 'brightness(.82)' : 'brightness(.66)'}`;
    card.style.pointerEvents = ad <= 2 ? 'auto' : 'none';
    card.style.visibility = ad <= 2 ? 'visible' : 'hidden';
  });
  const start = document.getElementById('btnStart');
  const claim = document.querySelector('#classSelect .hs-claim');
  if (claim && start) claim.disabled = start.disabled;
}

function step(dir) {
  const ctx = context();
  if (!ctx) return;
  const ui = ctx.root.__hsUi;
  const cards = ctx.cards;
  if (!cards.length) return;
  const next = (ui._hsIdx + dir + cards.length) % cards.length;
  ui._hsIdx = next;
  layout();
  const card = cards[next];
  if (card && !card.classList.contains('locked')) card.click();
  else {
    const start = document.getElementById('btnStart');
    if (start) start.disabled = true;
    layout();
  }
}

function decorate(ui) {
  const ctx = context();
  if (!ctx) return;
  const { root, grid, cards } = ctx;
  root.__hsUi = ui;
  root.classList.add('hs');
  grid.classList.add('hs-stage');
  const heading = root.querySelector('.cs-head h1');
  if (heading) heading.textContent = 'Claim Your Hero';
  const seedRow = root.querySelector('.cs-head .seed-row');
  const foot = root.querySelector('.cs-foot');
  if (seedRow && foot) foot.appendChild(seedRow);
  if (ui._hsIdx === undefined) {
    ui._hsIdx = ui.classChoice
      ? Math.max(0, CLASSES.findIndex((c) => c.id === ui.classChoice))
      : Math.floor(cards.length / 2);
  }
  cards.forEach((card, i) => {
    const c = CLASSES[i];
    if (!c) return;
    const locked = card.classList.contains('locked');
    card.classList.add('hs-card');
    card.innerHTML = `
      <div class="hs-crown"></div>
      <div class="hs-medal"><span>${c.emoji}</span></div>
      <div class="hs-name" style="color:${c.color || '#ece4cd'}">${c.name}</div>
      <div class="hs-desc">${c.desc}</div>
      <div class="hs-tags">${tagsFor(c).map((t) => `<div class="hs-tag">${t}</div>`).join('')}</div>
      ${locked ? '<div class="hs-seal">SEALED</div>' : ''}
      <div class="hs-corner tl"></div><div class="hs-corner tr"></div>
      <div class="hs-corner bl"></div><div class="hs-corner br"></div>`;
    card.addEventListener('click', () => {
      ui._hsIdx = i;
      requestAnimationFrame(() => layout());
    }, true);
    if (i === ui._hsIdx) card.style.visibility = 'visible';
  });

  let controls = root.querySelector('.hs-controls');
  if (!controls) {
    controls = document.createElement('div');
    controls.className = 'hs-controls';
    controls.innerHTML = `
      <button class="hs-arrow" data-dir="-1" aria-label="Previous hero">❮</button>
      <button class="hs-claim">Claim</button>
      <button class="hs-arrow" data-dir="1" aria-label="Next hero">❯</button>`;
    grid.insertAdjacentElement('afterend', controls);
    controls.querySelectorAll('.hs-arrow').forEach((btn) => {
      btn.addEventListener('click', () => step(Number(btn.dataset.dir)));
    });
    controls.querySelector('.hs-claim').addEventListener('click', () => {
      const start = document.getElementById('btnStart');
      if (start && !start.disabled) start.click();
    });
  }
  layout();
}

const build = UI.prototype.buildClassGrid;
UI.prototype.buildClassGrid = function () {
  build.call(this);
  decorate(this);
};

window.addEventListener('resize', layout);
window.addEventListener('keydown', (e) => {
  const root = document.getElementById('classSelect');
  if (!root || root.classList.contains('hidden')) return;
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  else if (e.key === 'Enter') {
    const start = document.getElementById('btnStart');
    if (start && !start.disabled) start.click();
  }
});
