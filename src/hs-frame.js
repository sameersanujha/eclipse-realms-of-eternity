// ============================================================================
// ECLIPSE — ornate gold frame skin for the hero-select screen
// Adds the gilded frame (assets/ui_frames/frame_gold.webp) around the focused
// hero card and the gem caps on the info panel. Purely decorative: it observes
// the existing DOM, so it never touches selection, claim or world-seed logic.
// If the artwork is missing the screen simply looks like it did before.
// ============================================================================

const FRAME_WEBP = 'assets/ui_frames/frame_gold.webp';
const FRAME_PNG = 'assets/ui_frames/frame_gold.png';
const CAP_TOP = 'assets/ui_frames/frame_cap_top.webp';
const CAP_BOTTOM = 'assets/ui_frames/frame_cap_bottom.webp';

const CSS = `
/* the gilded frame replaces the clipped pentagon card silhouette */
#classSelect.hs .hs-card{clip-path:none !important; overflow:visible !important; border-radius:2px}
#classSelect.hs .hs-card::after{display:none}
#classSelect.hs .hs-card .hs-plate{padding:6px 10px 16px}
#classSelect.hs .hs-card .hs-frame-img{
  position:absolute; left:50%; top:-1.5%; width:118%; height:84%;
  transform:translate(-50%,0); object-fit:fill; pointer-events:none;
  opacity:0; transition:opacity .35s ease; z-index:2;
  filter:drop-shadow(0 18px 30px rgba(0,0,0,.62))}
/* keep the head inside the frame window instead of behind its gold band */
#classSelect.hs .hs-card .hs-art img.hs-painted{top:13%; height:87%}
#classSelect.hs .hs-card .hs-plate{position:relative; z-index:4}
#classSelect.hs .hs-card.sel .hs-frame-img{opacity:1}
#classSelect.hs .hs-card.locked .hs-frame-img{display:none}
#classSelect.hs .hs-card.hovered .hs-frame-img{opacity:.55}
#classSelect.hs .hs-card.sel.hovered .hs-frame-img{opacity:1}

/* shorter cards on short laptop screens so the plate never hits the claim row */
@media (max-height:840px){
  #classSelect.hs .hs-card{width:clamp(190px,17vw,248px)}
}

/* let the gem caps hang outside the panel only when there is room; on small /
   short screens keep the panel scrollable so it cannot spill onto the cards */
@media (min-width:1181px) and (min-height:701px){
  #classSelect.hs .hs-info{overflow:visible}
}
#classSelect.hs .hs-info .hs-scroll{max-height:100%; overflow:auto; overscroll-behavior:contain}
#classSelect.hs .hs-info .hs-cap{
  position:absolute; left:50%; width:clamp(84px,7vw,120px); height:auto;
  transform:translateX(-50%); pointer-events:none; z-index:4;
  filter:drop-shadow(0 6px 14px rgba(0,0,0,.7))}
#classSelect.hs .hs-info .hs-cap.top{top:-30px}
#classSelect.hs .hs-info .hs-cap.bottom{bottom:-26px; transform:translateX(-50%) rotate(180deg)}
@media (max-height:840px){
  #classSelect.hs .hs-info .hs-cap{width:clamp(64px,5.4vw,92px)}
  #classSelect.hs .hs-info .hs-cap.top{top:-22px}
  #classSelect.hs .hs-info .hs-cap.bottom{bottom:-18px}
}
@media (max-width:720px){ #classSelect.hs .hs-info .hs-cap{display:none} }
`;

const styleEl = document.createElement('style');
styleEl.id = 'hero-select-frame-style';
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

function picture(cls) {
  const img = new Image();
  img.alt = '';
  img.className = cls;
  img.decoding = 'async';
  return img;
}

function load(img, webp, png) {
  img.onerror = () => {
    if (png && img.src.endsWith('.webp')) { img.onerror = null; img.src = png; return; }
    img.onerror = null;
    img.remove();
  };
  img.src = webp;
}

function decorate() {
  const grid = document.getElementById('classGrid');
  if (grid) {
    for (const card of grid.children) {
      if (card.querySelector('.hs-frame-img')) continue;
      const img = picture('hs-frame-img');
      load(img, FRAME_WEBP, FRAME_PNG);
      card.appendChild(img);
    }
  }
  const panel = document.getElementById('hsInfoPanel');
  if (panel && !panel.querySelector('.hs-cap.top')) {
    const top = picture('hs-cap top');
    load(top, CAP_TOP, CAP_TOP.replace('.webp', '.png'));
    const bottom = picture('hs-cap bottom');
    load(bottom, CAP_BOTTOM, CAP_BOTTOM.replace('.webp', '.png'));
    panel.append(top, bottom);
  }
}

decorate();
const root = document.getElementById('classSelect') || document.body;
new MutationObserver(() => decorate()).observe(root, { childList: true, subtree: true });
setInterval(decorate, 1500);
