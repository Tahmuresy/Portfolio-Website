/* shell.jsx — window manager, desktop icons, taskbar, start menu.
   Exposes window.Shell = { Desktop }. */
const { useState: uS, useRef: uR, useEffect: uE, useCallback: uCB } = React;

/* ---- window registry ---------------------------------------------- */
const REG = {
  mycomputer: { title: "My Computer", icon: "MyComputer", comp: "MyComputer", w: 560, h: 430 },
  robotic: { title: "Robotic_Fabrication.exe", icon: "Exe", comp: "Terminal", w: 560, h: 410 },
  rdmodular: { title: "RD_Modular_System.dll", icon: "Dll", comp: "RDModular", w: 740, h: 540 },
  housing: { title: "Ayman_Housing_Project.jpg — Windows Picture and Fax Viewer", icon: "Jpg", comp: "PictureViewer", w: 580, h: 470 },
  patent: { title: "Jointless_Timber_Patent.pdf — Adobe Reader", icon: "Pdf", comp: "Acrobat", w: 760, h: 560 },
  recycle: { title: "Recycle Bin", icon: "Recycle", comp: "Recycle", w: 480, h: 360 },
  diagrid: { title: "Diagrid Optimization (ARCC 2025)", icon: "Folder", comp: "Diagrid", w: 860, h: 620 },
  pickplace: { title: "Layer-by-Layer Pick and Place Collaboration Between Human and Robot Using Optimization", icon: "Folder", comp: "PickPlace", w: 820, h: 600 },
  golfpavilion: { title: "Innovative Reclamation and Design: A Lightweight Structure from Reclaimed Golf Clubs", icon: "Folder", comp: "GolfPavilion", w: 880, h: 630 },
  activebending: { title: "Active Bending Curved-Line Folding (ARCC 2025)", icon: "Folder", comp: "ActiveBending", w: 880, h: 630 },
  rotegrity: { title: "Rotegrity", icon: "Folder", comp: "Rotegrity", w: 900, h: 640 },
  tabriz: { title: "Tabriz Audio Arts Center", icon: "Folder", comp: "TabrizAudio", w: 900, h: 640 },
  paintcell: { title: "Painting From Its Own Marks", icon: "Folder", comp: "Pj_paintcell", w: 900, h: 640 },
  challenge01: { title: "Deposit-Referenced Painting Twin", icon: "Folder", comp: "Pj_challenge01", w: 900, h: 640 },
  fieldpaint: { title: "Field Paintings", icon: "Folder", comp: "Pj_fieldpaint", w: 900, h: 640 },
  choreo: { title: "Choreographies of Tolerance", icon: "Folder", comp: "Pj_choreo", w: 900, h: 640 },
  jrl: { title: "Jointless Reciprocal Lattice", icon: "Folder", comp: "Pj_jrl", w: 900, h: 640 },
  tehraninsideout: { title: "Tehran Inside-Out", icon: "Folder", comp: "Pj_tehraninsideout", w: 900, h: 640 },
  canopy: { title: "Transformable Canopy", icon: "Folder", comp: "Pj_canopy", w: 900, h: 640 },
  stadium: { title: "Multifunctional Stadium", icon: "Folder", comp: "Pj_stadium", w: 900, h: 640 },
  resume: { title: "My Résumé — WordPad", icon: "Notepad", comp: "Resume", w: 620, h: 540 },
  contact: { title: "Contact", icon: "Mail", comp: "Contact", w: 460, h: 400 },
  projects: { title: "My Projects", icon: "Folder", comp: "Projects", w: 580, h: 410 },
  newfolder: { title: "New Folder", icon: "Folder", comp: "NewFolder", w: 540, h: 380 },
  mondrian: { title: "Mondrian_Generator.exe", icon: "Mondrian", comp: "MondrianGenerator",
    w: Math.max(640, Math.min(1180, window.innerWidth - 80)), h: Math.max(480, Math.min(780, window.innerHeight - 90)) }
};
const ICON = (name) => window.Icons[name] ? window.Icons[name]() : null;

/* ---- desktop items: organised into four corners, still draggable + persisted.
   Each item carries an anchor + offsets (ax, ay) resolved to pixels at init:
     "tl" top-left      → x = ax,                 y = ay
     "tr" top-right     → x = innerWidth  - ax,   y = ay
     "br" bottom-right  → x = innerWidth  - ax,   y = innerHeight - ay
   kind:"win" opens a window (REG[key]); kind:"app" throws a decoy splash/error;
   kind:"link" opens an external URL in a new tab. */
const DESK_ITEMS = [
// ── TOP-LEFT · system ─────────────────────────────────────────────
{ key: "mycomputer", kind: "win", label: "My Computer", img: "assets/img/ic-mycomputer.png", anchor: "tl", ax: 28, ay: 22 },
{ key: "recycle", kind: "win", label: "Recycle Bin", img: "assets/img/ic-recycle.png", anchor: "tl", ax: 28, ay: 120 },
{ key: "mondrian", kind: "win", label: "Mondrian Generator", anchor: "tl", ax: 128, ay: 22, preview: "assets/img/mondrian-preview.jpg", caption: "Mondrian Generator — draw & complete", year: "2026" },
// ── TOP-LEFT (below system) · project folders + files ─────────────
{ key: "projects", kind: "win", label: "My Projects", anchor: "tl", ax: 28, ay: 238 },
{ key: "robotic", kind: "win", label: "Robotic_Fabrication.exe", anchor: "tl", ax: 128, ay: 238, preview: "assets/img/brick-laying.jpg", caption: "Robotic Fabrication", year: "2023" },
{ key: "patent", kind: "win", label: "Jointless_Timber_Patent.pdf", anchor: "tl", ax: 28, ay: 334, preview: "assets/img/dome.jpg", caption: "Jointless Timber Patent", year: "2024" },
{ key: "diagrid", kind: "win", label: "Diagrid Optimization (ARCC 2025)", anchor: "tl", ax: 128, ay: 334, preview: "assets/img/diagrid/hero.jpg", caption: "Diagrid Optimization", year: "2025" },
{ key: "pickplace", kind: "win", label: "Robotic Pick & Place", anchor: "tl", ax: 28, ay: 430, preview: "assets/img/pp-hero.jpg", caption: "Robotic Pick & Place", year: "2023" },
{ key: "golfpavilion", kind: "win", label: "Golf Club Pavilion", anchor: "tl", ax: 128, ay: 430, preview: "assets/img/golf/golf-hero.jpg", caption: "Golf Club Pavilion", year: "2024" },
{ key: "activebending", kind: "win", label: "Active Bending (ARCC 2025)", anchor: "tl", ax: 28, ay: 526, preview: "assets/img/bending/hero.jpg", caption: "Active Bending Curved-Line Folding", year: "2025" },
{ key: "rotegrity", kind: "win", label: "Rotegrity", anchor: "tl", ax: 128, ay: 526, preview: "assets/img/rotegrity/render-single.jpg", caption: "Rotegrity", year: "2019" },
{ key: "tabriz", kind: "win", label: "Tabriz Audio Arts Center", anchor: "tl", ax: 128, ay: 622, preview: "assets/img/tabriz/render-1.jpg", caption: "Tabriz Audio Arts Center", year: "2017" },
{ key: "newfolder", kind: "win", label: "New Folder", anchor: "tl", ax: 28, ay: 622 },
// ── TOP-LEFT (third column) · newer projects ──────────────────────
{ key: "paintcell", kind: "win", label: "Painting From Its Own Marks", anchor: "tl", ax: 228, ay: 22, preview: "assets/img/paintcell/sn_outdoor.jpg", caption: "Painting From Its Own Marks", year: "2026" },
{ key: "challenge01", kind: "win", label: "Painting Twin (challenge01)", anchor: "tl", ax: 228, ay: 118, preview: "assets/img/challenge01/c1_hero.jpg", caption: "Deposit-Referenced Painting Twin", year: "2026" },
{ key: "fieldpaint", kind: "win", label: "Field Paintings", anchor: "tl", ax: 228, ay: 214, preview: "assets/img/fieldpaint/vx_full.jpg", caption: "Field Paintings", year: "2026" },
{ key: "choreo", kind: "win", label: "Choreographies of Tolerance", anchor: "tl", ax: 228, ay: 310, preview: "assets/img/choreo/cover_r3d.jpg", caption: "Choreographies of Tolerance", year: "2026" },
{ key: "jrl", kind: "win", label: "Jointless Reciprocal Lattice", anchor: "tl", ax: 228, ay: 406, preview: "assets/img/jrl/jrl_cols.jpg", caption: "Jointless Reciprocal Lattice", year: "2025" },
{ key: "tehraninsideout", kind: "win", label: "Tehran Inside-Out", anchor: "tl", ax: 228, ay: 502, preview: "assets/img/tehran/th_photo.jpg", caption: "Tehran Inside-Out", year: "2018" },
{ key: "canopy", kind: "win", label: "Transformable Canopy", anchor: "tl", ax: 228, ay: 598, preview: "assets/img/canopy/cn_photo.jpg", caption: "Transformable Canopy", year: "2018" },
{ key: "stadium", kind: "win", label: "Multifunctional Stadium", anchor: "tl", ax: 128, ay: 120, preview: "assets/img/stadium/st_render.jpg", caption: "Multifunctional Stadium", year: "2019" },
// ── TOP-RIGHT · software (3-col grid) ─────────────────────────────
{ key: "rhino", kind: "app", label: "Rhinoceros 5", img: "assets/img/app-rhino.png", anchor: "tr", ax: 300, ay: 22 },
{ key: "illustrator", kind: "app", label: "Adobe Illustrator CS6", img: "assets/img/app-illustrator.png", anchor: "tr", ax: 204, ay: 22 },
{ key: "photoshop", kind: "app", label: "Photoshop CS4", img: "assets/img/app-photoshop.png", anchor: "tr", ax: 108, ay: 22 },
{ key: "lumion", kind: "app", label: "Lumion 6", img: "assets/img/app-lumion.png", anchor: "tr", ax: 300, ay: 118 },
{ key: "sketchup", kind: "app", label: "SketchUp Pro 2015", img: "assets/img/app-sketchup.png", anchor: "tr", ax: 204, ay: 118 },
{ key: "max3ds", kind: "app", label: "3ds Max 2014", img: "assets/img/app-3dsmax.png", anchor: "tr", ax: 108, ay: 118 },
{ key: "keyshot", kind: "app", label: "KeyShot 6", img: "assets/img/app-keyshot.jpg", anchor: "tr", ax: 300, ay: 214 },
{ key: "autocad", kind: "app", label: "AutoCAD 2012", img: "assets/img/app-autocad.png", anchor: "tr", ax: 204, ay: 214 },
{ key: "revit", kind: "app", label: "Revit 2017", img: "assets/img/app-revit.png", anchor: "tr", ax: 108, ay: 214 },
// ── TOP-RIGHT (4th column) · extra software (display-only) ────────
{ key: "vscode", kind: "app", label: "Visual Studio Code", img: "assets/img/app-vscode.png", noClick: true, anchor: "tr", ax: 396, ay: 22 },
{ key: "vray", kind: "app", label: "V-Ray", img: "assets/img/app-vray.jpg", brand: true, noClick: true, anchor: "tr", ax: 396, ay: 118 },
{ key: "karamba", kind: "app", label: "Karamba3D", img: "assets/img/app-karamba.png", noClick: true, anchor: "tr", ax: 396, ay: 214 },
// ── TOP-RIGHT (own row) · games ───────────────────────────────────
{ key: "dota2", kind: "app", label: "Dota 2", img: "assets/img/ic-dota2.png", brand: true, anchor: "tr", ax: 300, ay: 330 },
{ key: "steam", kind: "app", label: "Steam", img: "assets/img/ic-steam-new.webp", brand: true, anchor: "tr", ax: 204, ay: 330 },
{ key: "cs16", kind: "app", label: "Counter-Strike 1.6", img: "assets/img/ic-cs-new.png", brand: true, anchor: "tr", ax: 108, ay: 330 },
// ── BOTTOM-RIGHT · social links (one row) ─────────────────────────
{ key: "linkedin", kind: "link", label: "LinkedIn", img: "assets/img/ic-linkedin.svg", brand: true, url: "https://www.linkedin.com/", anchor: "br", ax: 104, ay: 122 },
{ key: "facebook", kind: "link", label: "Facebook", img: "assets/img/ic-facebook.png", brand: true, url: "https://www.facebook.com/tahmures.gh", anchor: "br", ax: 200, ay: 122 },
{ key: "youtube", kind: "link", label: "YouTube", img: "assets/img/ic-youtube.svg", brand: true, url: "https://www.youtube.com/@tahmuresgh5377", anchor: "br", ax: 296, ay: 122 },
{ key: "instagram", kind: "link", label: "Instagram", img: "assets/img/ic-instagram.jpg", brand: true, url: "https://www.instagram.com/tahmuresy/", anchor: "br", ax: 392, ay: 122 },
{ key: "spotify", kind: "link", label: "Spotify", img: "assets/img/ic-spotify.jpg", brand: true, url: "https://open.spotify.com/user/31ggydruftgxouqt7d2nobfpxohq?si=50cd9e9caad84aaf", anchor: "br", ax: 488, ay: 122 },
{ key: "scholar", kind: "link", label: "Google Scholar", img: "assets/img/ic-scholar.png", brand: true, url: "https://scholar.google.com/citations?user=oIuTKCkAAAAJ&hl=en", anchor: "br", ax: 584, ay: 122 },
{ key: "researchgate", kind: "link", label: "ResearchGate", img: "assets/img/ic-researchgate.png", brand: true, url: "https://www.researchgate.net/profile/Tahmures-Ghiyasi?ev=hdr_xprf", anchor: "br", ax: 680, ay: 122 }];


/* ---- phone layout ---------------------------------------------------
   At ≤760px the desktop switches to a curated home screen: a tidy icon grid
   (tap to open), a social dock, and full-screen windows (see the PHONE
   sections in xp.css / content.css). Software + game launchers are left off. */
const PHONE_MQ = "(max-width: 760px)";
window.isPhone = () => !!(window.matchMedia && window.matchMedia(PHONE_MQ).matches);
function usePhone() {
  const [p, setP] = uS(window.isPhone());
  uE(() => {
    const mq = window.matchMedia(PHONE_MQ), h = () => setP(mq.matches);
    mq.addEventListener ? mq.addEventListener("change", h) : mq.addListener(h);
    return () => mq.removeEventListener ? mq.removeEventListener("change", h) : mq.removeListener(h);
  }, []);
  return p;
}
// home-screen icons, laid out XP-style: they fill DOWN each column from the
// top-left, then move right (3 per column — see .mhome in xp.css)
const PHONE_HOME = [
  ["resume", "Résumé"], ["contact", "Contact"], ["mycomputer", "My Computer"],
  ["projects", "My Projects"], ["mondrian", "Mondrian"], ["robotic", "Robotic Fab"],
  ["paintcell", "Painting"], ["challenge01", "Painting Twin"], ["fieldpaint", "Field Paintings"],
  ["choreo", "Choreographies"], ["jrl", "JRL"], ["tehraninsideout", "Tehran Inside-Out"],
  ["canopy", "Canopy"], ["stadium", "Stadium"],
  ["pickplace", "Pick & Place"], ["patent", "JRL Patent"], ["diagrid", "Diagrid"],
  ["golfpavilion", "Golf Pavilion"], ["activebending", "Active Bending"], ["rotegrity", "Rotegrity"],
  ["tabriz", "Tabriz Audio"], ["newfolder", "New Folder"], ["recycle", "Recycle Bin"]];
// social dock: transparent copies of the logos that ship with a white background
const DOCK_IMG = { instagram: "ic-instagram-t.png", spotify: "ic-spotify-t.png", researchgate: "ic-researchgate-t.png" };

// bottom-edge colour of windows whose content isn't white (shows under Safari's toolbar)
const WIN_FLOOR = { robotic: "#0a0a12", patent: "#535353", housing: "#d9d4c2" };

let Z = 10;

function useWindows() {
  const [wins, setWins] = uS([]);
  const open = uCB((id) => {
    if (id === "mondrian" && window.innerWidth < 760) { window.location.href = "mondrian-generator/"; return; }
    setWins((prev) => {
      const ex = prev.find((w) => w.id === id);
      if (ex) return prev.map((w) => w.id === id ? { ...w, min: false, z: ++Z } : w);
      const r = REG[id];if (!r) return prev;
      const n = prev.length;
      const x = Math.min(120 + n * 26, window.innerWidth - r.w - 30);
      const y = Math.min(40 + n * 24, Math.max(20, window.innerHeight - r.h - 60));
      return [...prev, { id, x: Math.max(8, x), y: Math.max(6, y), w: r.w, h: r.h, z: ++Z, min: false, max: false }];
    });
  }, []);
  const close = uCB((id) => setWins((p) => p.filter((w) => w.id !== id)), []);
  const focus = uCB((id) => setWins((p) => p.map((w) => w.id === id ? { ...w, z: ++Z } : w)), []);
  const setMin = uCB((id, v) => setWins((p) => p.map((w) => w.id === id ? { ...w, min: v, z: v ? w.z : ++Z } : w)), []);
  const toggleMax = uCB((id) => setWins((p) => p.map((w) => {
    if (w.id !== id) return w;
    if (w.max) return { ...w, max: false, ...(w.prev || {}), z: ++Z };
    return { ...w, max: true, prev: { x: w.x, y: w.y, w: w.w, h: w.h }, z: ++Z };
  })), []);
  const move = uCB((id, x, y) => setWins((p) => p.map((w) => w.id === id ? { ...w, x, y } : w)), []);
  const size = uCB((id, wd, ht) => setWins((p) => p.map((w) => w.id === id ? { ...w, w: wd, h: ht } : w)), []);
  const topZ = wins.reduce((m, w) => Math.max(m, w.z), 0);
  return { wins, open, close, focus, setMin, toggleMax, move, size, topZ };
}

/* ---- Window component --------------------------------------------- */
function Win({ w, api, accent, radius }) {
  const r = REG[w.id];
  const ref = uR(null);
  const drag = uR(null);
  const Comp = window.Apps[r.comp];
  const active = w.z === api.topZ && !w.min;

  // Drag mutates the DOM directly during the gesture and commits to React
  // state only on release — so we don't reconcile every window each frame.
  const onTitleDown = (e) => {
    if (w.max || window.isPhone()) return;
    if (e.target.closest(".tbtn")) return;
    api.focus(w.id);
    const el = ref.current;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - rect.left, dy = e.clientY - rect.top;
    el.classList.add("is-dragging");
    let lastX = w.x, lastY = w.y, raf = 0, px = 0, py = 0;
    const apply = () => { raf = 0; el.style.left = lastX + "px"; el.style.top = lastY + "px"; };
    const mv = (ev) => {
      lastX = Math.min(Math.max(-r.w + 90, ev.clientX - dx), window.innerWidth - 60);
      lastY = Math.min(Math.max(0, ev.clientY - dy), window.innerHeight - 60);
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const up = () => {
      if (raf) cancelAnimationFrame(raf);
      el.classList.remove("is-dragging");
      api.move(w.id, lastX, lastY);
      window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  const onResizeDown = (e) => {
    e.stopPropagation(); api.focus(w.id);
    document.body.classList.add("is-resizing");
    const el = ref.current;
    const sx = e.clientX, sy = e.clientY, sw = w.w, sh = w.h;
    let lw = w.w, lh = w.h, raf = 0;
    const apply = () => { raf = 0; el.style.width = lw + "px"; el.style.height = lh + "px"; };
    const mv = (ev) => {
      lw = Math.max(r.w * 0.55, sw + ev.clientX - sx);
      lh = Math.max(160, sh + ev.clientY - sy);
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const up = () => {
      if (raf) cancelAnimationFrame(raf);
      api.size(w.id, lw, lh);
      document.body.classList.remove("is-resizing");
      window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };

  // phones: a project folder scrolls as one column, so when a tap switches the
  // folder view (breadcrumb changes, e.g. into "Design Files"), start at the top
  const onBodyTap = () => {
    if (!window.isPhone()) return;
    const el = ref.current; if (!el) return;
    const crumb = () => { const a = el.querySelector(".pp-addr"); return a ? a.textContent : null; };
    const before = crumb();
    setTimeout(() => {
      if (crumb() !== before) { const sc = el.querySelector(".exp"); if (sc) sc.scrollTop = 0; }
    }, 0);
  };

  const style = w.max ?
  { left: 0, top: 0, width: "100%", height: "calc(100% - 30px)", zIndex: w.z, display: w.min ? "none" : "flex" } :
  { left: w.x, top: w.y, width: w.w, height: w.h, zIndex: w.z, display: w.min ? "none" : "flex" };

  return (
    <div ref={ref} className={"win" + (active ? "" : " is-inactive") + (w.max ? " is-max" : "")} style={style}
    onPointerDown={() => api.focus(w.id)}>
      <div className="win__titlebar" onPointerDown={onTitleDown} onDoubleClick={() => { if (!window.isPhone()) api.toggleMax(w.id); }}>
        <span className="win__icon">{ICON(r.icon)}</span>
        <span className="win__title">{r.title}</span>
        <div className="win__btns">
          <div className="tbtn" title="Minimize" onClick={() => api.setMin(w.id, true)}>
            <svg viewBox="0 0 10 10"><rect x="1" y="7" width="8" height="2" fill="#fff" /></svg>
          </div>
          <div className="tbtn tbtn--max" title="Maximize" onClick={() => api.toggleMax(w.id)}>
            <svg viewBox="0 0 10 10"><rect x="1" y="1" width="8" height="8" fill="none" stroke="#fff" strokeWidth="1.6" /><rect x="1" y="1" width="8" height="2.4" fill="#fff" /></svg>
          </div>
          <div className="tbtn tbtn--close" title="Close" onClick={() => api.close(w.id)}>
            <svg viewBox="0 0 10 10"><path d="M1 1l8 8M9 1l-8 8" stroke="#fff" strokeWidth="1.8" /></svg>
          </div>
        </div>
      </div>
      <div className="win__body" onClickCapture={onBodyTap}>
        {Comp ? <Comp open={api.open} /> : <div style={{ padding: 20 }}>missing: {r.comp}</div>}
      </div>
      {!w.max && <div className="win__resize" onPointerDown={onResizeDown}></div>}
    </div>);

}

/* ---- Desktop icon (draggable, free-scatter) ----------------------- */
function DIcon({ icon, label, pos, selected, onSelect, onOpen, onMove, onHover }) {
  const moved = uR(false);
  const ref = uR(null);
  const down = (e) => {
    e.stopPropagation();
    onSelect();
    if (onHover) onHover(null);
    const el = ref.current;
    const sx = e.clientX,sy = e.clientY,ox = pos.x,oy = pos.y;
    moved.current = false;
    let lx = ox, ly = oy, raf = 0;
    const apply = () => { raf = 0; el.style.left = lx + "px"; el.style.top = ly + "px"; };
    const mv = (ev) => {
      const dx = ev.clientX - sx,dy = ev.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true;
      if (moved.current) {
        lx = Math.max(0, Math.min(ox + dx, window.innerWidth - 70));
        ly = Math.max(0, Math.min(oy + dy, window.innerHeight - 60));
        if (!raf) raf = requestAnimationFrame(apply);
      }
    };
    const up = () => {
      if (raf) cancelAnimationFrame(raf);
      if (moved.current) onMove(lx, ly);
      window.removeEventListener("pointermove", mv);window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", mv);window.addEventListener("pointerup", up);
  };
  return (
    <div ref={ref} className={"dicon" + (selected ? " is-selected" : "")}
    style={{ left: pos.x, top: pos.y }}
    onPointerDown={down}
    onMouseEnter={() => { if (onHover && !moved.current) onHover(true); }}
    onMouseLeave={() => { if (onHover) onHover(false); }}
    onDoubleClick={() => {if (!moved.current) onOpen();}}>
      <div className="dicon__img">{icon}</div>
      <div className="dicon__label">{label}</div>
    </div>);

}

/* ---- Start menu --------------------------------------------------- */
function StartMenu({ onPick, onClose, onLogoff, avatar }) {
  uE(() => {
    const h = () => onClose();
    window.addEventListener("pointerdown", h);
    return () => window.removeEventListener("pointerdown", h);
  }, []);
  const II = window.Icons;
  const left = [
  ["mondrian", "Mondrian Generator", "draw a line · it paints the rest", II.Mondrian()],
  ["mycomputer", "My Computer", "browse skills + hardware", II.MyComputer()],
  ["robotic", "Robotic Fabrication", "HRC assembly terminal", II.Exe()],
  ["patent", "Jointless Timber Patent", "US 63/662,495", II.Pdf()],
  ["rdmodular", "RD Modular System", "rhombic-dodec lattice", II.Dll()]];

  const right = [
  ["resume", "My Résumé", II.Notepad()],
  ["projects", "All Projects", II.Folder()],
  ["housing", "My Pictures", II.Jpg()],
  ["contact", "Contact", II.Mail()],
  ["recycle", "Recycle Bin", II.Recycle && II.Recycle()]];

  return (
    <div className="startmenu" onPointerDown={(e) => e.stopPropagation()}>
      <div className="startmenu__header">
        <div className="startmenu__avatar" style={{ backgroundImage: `url(${avatar})` }}></div>
        <div className="startmenu__user">Tahmures Ghiyasi</div>
      </div>
      <div className="startmenu__body">
        <div className="startmenu__col startmenu__col--left">
          <div className="startmenu__pinned">
            {left.slice(0, 2).map((it) =>
            <div className="sm-item" key={it[0]} onClick={() => onPick(it[0])}>
                <span className="sm-item__ico">{it[3]}</span><div><b>{it[1]}</b><small>{it[2]}</small></div>
              </div>
            )}
          </div>
          {left.slice(2).map((it) =>
          <div className="sm-item" key={it[0]} onClick={() => onPick(it[0])}>
              <span className="sm-item__ico">{it[3]}</span><div><b>{it[1]}</b><small>{it[2]}</small></div>
            </div>
          )}
          <div className="sm-sep"></div>
          <div className="sm-item" onClick={() => onPick("diagrid")}>
            <span className="sm-item__ico">{II.Folder()}</span><div><b>Diagrid Optimization</b><small>ARCC 2025</small></div>
          </div>
          <div className="sm-item" onClick={() => onPick("golfpavilion")}>
            <span className="sm-item__ico">{II.Folder()}</span><div><b>Golf Club Pavilion</b><small>2nd Place · IASS 2024</small></div>
          </div>
          <div className="sm-item" onClick={() => onPick("activebending")}>
            <span className="sm-item__ico">{II.Folder()}</span><div><b>Active Bending Curved-Line Folding</b><small>ARCC 2025</small></div>
          </div>
          <div className="sm-item" onClick={() => onPick("rotegrity")}>
            <span className="sm-item__ico">{II.Folder()}</span><div><b>Rotegrity</b><small>Nexorade sphere · 2019</small></div>
          </div>
          <div className="sm-item" onClick={() => onPick("tabriz")}>
            <span className="sm-item__ico">{II.Folder()}</span><div><b>Tabriz Audio Arts Center</b><small>Tabriz Islamic Arts Univ. · 2017</small></div>
          </div>
        </div>
        <div className="startmenu__col startmenu__col--right">
          {right.map((it) =>
          <div className="sm-item" key={it[0]} onClick={() => onPick(it[0])}>
              <span className="sm-item__ico">{it[2]}</span><b>{it[1]}</b>
            </div>
          )}
          <div className="sm-sep"></div>
          <div className="sm-item" onClick={() => onPick("contact")}>
            <span className="sm-item__ico">{II.Help()}</span><b>Help and Support</b>
          </div>
          <div className="sm-item" onClick={() => onPick("projects")}>
            <span className="sm-item__ico">{II.Search()}</span><b>Search</b>
          </div>
        </div>
      </div>
      <div className="startmenu__footer">
        <div className="sm-foot" onClick={onLogoff}><span className="sm-foot__ico">{II.Logoff()}</span>Log Off</div>
        <div className="sm-foot" onClick={onLogoff}><span className="sm-foot__ico">{II.Power()}</span>Turn Off</div>
      </div>
    </div>);

}

/* ---- Clock -------------------------------------------------------- */
function Clock() {
  const [t, setT] = uS(new Date());
  uE(() => {const id = setInterval(() => setT(new Date()), 10000);return () => clearInterval(id);}, []);
  const hh = t.getHours() % 12 || 12,mm = String(t.getMinutes()).padStart(2, "0");
  const ap = t.getHours() < 12 ? "AM" : "PM";
  return <div className="tray__clock" title={t.toDateString()}>{hh}:{mm} {ap}</div>;
}

/* ---- Hover preview: a framed project plate that physics-tracks the cursor.
   Borrowed from interaction-led portfolios, tuned restrained for AEC. ---- */
function HoverPreview({ data }) {
  const ref = uR(null);
  const st = uR({ x: 0, y: 0, tx: 0, ty: 0, init: false });
  uE(() => {
    const onMove = (e) => {
      const s = st.current;
      s.tx = e.clientX; s.ty = e.clientY;
      if (!s.init) { s.x = s.tx; s.y = s.ty; s.init = true; }
    };
    window.addEventListener("pointermove", onMove);
    let raf = 0;
    const loop = () => {
      const s = st.current, el = ref.current;
      s.x += (s.tx - s.x) * 0.18;
      s.y += (s.ty - s.y) * 0.18;
      if (el) {
        const tilt = Math.max(-5, Math.min(5, (s.tx - s.x) * 0.45));
        const W = 300, H = 250;
        const offX = (s.x + 28 + W > window.innerWidth) ? -(W + 28) : 28;
        const offY = (s.y + 20 + H > window.innerHeight) ? -(H + 20) : 20;
        el.style.transform =
          `translate3d(${s.x}px, ${s.y}px, 0) translate(${offX}px, ${offY}px) rotate(${tilt}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={ref} className={"hoverprev" + (data ? " is-on" : "")} aria-hidden="true">
      {data &&
      <React.Fragment>
        <div className="hoverprev__plate"><img src={data.preview} alt="" /></div>
        <div className="hoverprev__cap">
          <span className="hoverprev__name">{data.caption}</span>
          <span className="hoverprev__year">{data.year}</span>
        </div>
      </React.Fragment>}
    </div>);

}

/* ---- "play with the logo?" confirm dialog ------------------------- */
function PlayPrompt({ onPlay, onCancel }) {
  uE(() => {
    const onKey = (e) => { if (e.key === "Escape") onCancel(); if (e.key === "Enter") onPlay(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPlay, onCancel]);
  const EI = window.Dialogs && window.Dialogs.ErrorIcon;
  return (
    <React.Fragment>
      <div className="dlg-veil" onPointerDown={(e) => { e.stopPropagation(); onCancel(); }}></div>
      <div className="dlg dlg--center" style={{ zIndex: 100000 }} onPointerDown={(e) => e.stopPropagation()}>
        <div className="win__titlebar">
          <span className="win__icon">{window.Icons && window.Icons.MyComputer ? window.Icons.MyComputer() : null}</span>
          <span className="win__title">Tahmures.exe</span>
          <div className="win__btns">
            <div className="tbtn tbtn--close" title="Close" onClick={onCancel}>
              <svg viewBox="0 0 10 10"><path d="M1 1l8 8M9 1l-8 8" stroke="#fff" strokeWidth="1.8" /></svg>
            </div>
          </div>
        </div>
        <div className="dlg__inner">
          <div className="dlg__body">
            <div className="dlg__ico">{EI ? <EI type="info" /> : null}</div>
            <div className="dlg__msg">
              <div><b>Do you want to play with the logo?</b></div>
              <div style={{ height: 8 }}></div>
              <div>The logo will come to life as a set of 3D blocks. Grab any piece and drag it anywhere on the desktop.</div>
            </div>
          </div>
          <div className="dlg__btns">
            <button className="xp-btn" autoFocus onClick={onPlay}>Play</button>
            <button className="xp-btn" onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </div>
    </React.Fragment>);
}

/* ---- Desktop (root of the OS) ------------------------------------- */
function Desktop({ tweaks, onLogoff, avatar, wallpaper }) {
  const api = useWindows();
  const phone = usePhone();
  const [sel, setSel] = uS(null);
  const [preview, setPreview] = uS(null);
  const [startOpen, setStartOpen] = uS(false);
  const [launches, setLaunches] = uS([]);
  // the painted-logo → live-3D swap: false until the user clicks the logo and
  // confirms the prompt, then live forever
  const [swapped, setSwapped] = uS(false);
  const [askPlay, setAskPlay] = uS(false);
  const lkey = uR(0);
  const logoMode = tweaks.wallStyle === 'logo';
  const calibrating = !!(window.Logo3D && window.Logo3D.CALIBRATE);
  const II = window.Icons;

  // corner-anchored icon positions, persisted to localStorage
  const [positions, setPositions] = uS(() => {
    const base = {};
    const vw = window.innerWidth, vh = window.innerHeight;
    DESK_ITEMS.forEach((it) => {
      let x, y;
      if (it.anchor === "tr") { x = vw - it.ax; y = it.ay; }
      else if (it.anchor === "br") { x = vw - it.ax; y = vh - it.ay; }
      else { x = it.ax; y = it.ay; }
      base[it.key] = { x: Math.max(0, x), y: Math.max(0, y) };
    });
    try {
      const saved = JSON.parse(localStorage.getItem("jrl_icons_v4") || "{}");
      Object.keys(saved).forEach((k) => {if (base[k]) base[k] = saved[k];});
    } catch (e) {}
    return base;
  });
  const moveIcon = uCB((key, x, y) => setPositions((p) => {
    const np = { ...p, [key]: { x, y } };
    try {localStorage.setItem("jrl_icons_v4", JSON.stringify(np));} catch (e) {}
    return np;
  }), []);

  const launchApp = uCB((appId) => {
    const n = lkey.current++;
    const cx = Math.max(40, window.innerWidth / 2 - 200 + n % 4 * 22);
    const cy = Math.max(60, window.innerHeight / 2 - 150 + n % 4 * 20);
    setLaunches((p) => [...p, { key: n, appId, x: cx, y: cy, z: ++Z }]);
  }, []);
  const closeLaunch = uCB((k) => setLaunches((p) => p.filter((l) => l.key !== k)), []);
  const focusLaunch = uCB((k) => setLaunches((p) => p.map((l) => l.key === k ? { ...l, z: ++Z } : l)), []);
  const openItem = uCB((it) => {setPreview(null);if (it.noClick) return;if (it.kind === "link") {window.open(it.url, "_blank", "noopener");} else if (it.kind === "app") launchApp(it.key);else api.open(it.key);}, [api.open, launchApp]);

  // phones: .mwall (xp.css) runs the wallpaper under Safari's bars; with a
  // window open it shows the title-bar blue above and the window's own colour
  // below instead. Android Chrome's bar follows via theme-color.
  uE(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    const clear = () => { root.classList.remove("m-win"); root.style.removeProperty("--m-floor"); root.style.removeProperty("--m-ceil"); };
    if (!phone) { clear(); return clear; }
    const top = api.wins.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];
    root.classList.toggle("m-win", !!top);
    if (top) root.style.setProperty("--m-floor", WIN_FLOOR[top.id] || "#ffffff");
    const ceil = top ? "#0a60e8" : "#5f9cf0";       // Safari's status-bar strip colour
    root.style.setProperty("--m-ceil", ceil);
    if (meta) meta.setAttribute("content", ceil);
    return clear;
  }, [phone, api.wins]);

  // expose opener so boot/login deep-links could use it
  uE(() => {window.__openWin = api.open;window.__launchApp = launchApp;}, [api.open, launchApp]);

  // The swap is now triggered by the user: clicking the painted logo opens a
  // prompt; "Play" fades the without-logo wallpaper in (erasing the painted
  // mark) AND fades the live 3D canvas in at the same instant — so the painted
  // logo appears to come alive in place. From then on it stays live forever. In
  // CALIBRATE mode we never swap (the painted logo stays visible so the 3D model
  // can be lined up over it).
  const startPlay = uCB(() => { setAskPlay(false); setSwapped(true); }, []);

  return (
    <div className="desktop" onPointerDown={() => {setSel(null);setPreview(null);}}>
      {phone && <div className="mwall" aria-hidden="true"></div>}
      <div className="desktop__wall" style={{ background: tweaks.wallStyle === 'solid' ?
        'radial-gradient(120% 90% at 50% 8%, #4f74cf 0%, #34529f 60%, #24397a 100%)' : undefined, backgroundSize: "cover", backgroundPosition: "center center", opacity: "0.1" }}></div>
      {tweaks.wallStyle === 'bliss' && wallpaper &&
      <div className="desktop__bliss" style={{ backgroundImage: `url(${wallpaper})` }}></div>}
      {tweaks.wallStyle === 'photo' && wallpaper &&
      <div className="desktop__portrait" style={{ backgroundImage: `url(${wallpaper})` }}></div>}
      {tweaks.wallStyle === 'memphis' &&
      <div className="desktop__memphis" style={{ backgroundImage: "url('assets/img/brand-memphis.png')" }}></div>}

      {/* logo wallpaper — the painted Bliss + logo plate */}
      {logoMode &&
      <div className="desktop__wall--logo" style={{ backgroundImage: "url('assets/img/bliss-logo.jpg')" }}></div>}

      {!logoMode && <div className="desktop__vignette"></div>}

      {/* phone: curated home grid + social dock (tap to open) */}
      {phone &&
      <div className="mhome">
        {PHONE_HOME.map(([key, label]) => {
          const it = DESK_ITEMS.find((d) => d.key === key) || { key, kind: "win" };
          return (
            <button key={key} className="micon" onClick={() => openItem(it)}>
              <span className="micon__img">{it.img ? <img src={it.img} alt="" className="nodrag" /> : ICON(REG[key].icon)}</span>
              <span className="micon__label">{label}</span>
            </button>);
        })}
      </div>}
      {phone &&
      <nav className="mdock" aria-label="Links">
        {DESK_ITEMS.filter((it) => it.kind === "link").map((it) =>
        <a key={it.key} className="mdock__a" href={it.url} target="_blank" rel="noopener" aria-label={it.label} title={it.label}>
          <img src={DOCK_IMG[it.key] || it.img} alt="" className="nodrag" />
        </a>
        )}
      </nav>}

      {/* desktop: scattered, draggable desktop icons */}
      {!phone && DESK_ITEMS.map((it) =>
      <DIcon key={it.key}
      icon={it.img ? <img src={it.img} alt="" className={"nodrag" + (it.brand ? " brand" : "")} /> : ICON(REG[it.key].icon)}
      label={it.label} pos={positions[it.key]} selected={sel === it.key}
      onSelect={() => setSel(it.key)} onOpen={() => openItem(it)}
      onHover={it.preview ? (on) => setPreview(on ? it : null) : null}
      onMove={(x, y) => moveIcon(it.key, x, y)} />
      )}

      {!phone && <HoverPreview data={preview} />}

      {/* windows */}
      {api.wins.map((w) => <Win key={w.id} w={w} api={api} accent={tweaks.accent} radius={tweaks.radius} />)}

      {/* decoy error dialogs */}
      {launches.map((l) =>
      <window.Dialogs.Launcher key={l.key} appId={l.appId} x={l.x} y={l.y} z={l.z}
      onClose={() => closeLaunch(l.key)} onFocus={() => focusLaunch(l.key)} />
      )}


      {/* start menu */}
      {startOpen && <StartMenu avatar={avatar}
      onPick={(id) => {setStartOpen(false);api.open(id);}}
      onClose={() => setStartOpen(false)}
      onLogoff={() => {setStartOpen(false);onLogoff();}} />}

      {/* taskbar */}
      <div className="taskbar" onPointerDown={(e) => e.stopPropagation()}>
        <button className={"startbtn" + (startOpen ? " is-open" : "")}
        onPointerDown={(e) => {e.stopPropagation();setStartOpen((o) => !o);}}>start</button>
        <div className="taskbar__quick">
          <span className="qbtn" title="My Computer" onClick={() => api.open("mycomputer")}>{II.MyComputer()}</span>
          <span className="qbtn" title="Résumé" onClick={() => api.open("resume")}>{II.Notepad()}</span>
          <span className="qbtn" title="Contact" onClick={() => api.open("contact")}>{II.Mail()}</span>
        </div>
        <div className="taskbar__tasks">
          {api.wins.map((w) => {
            const r = REG[w.id];
            const active = w.z === api.topZ && !w.min;
            return (
              <div key={w.id} className={"taskbtn" + (active ? " is-active" : "") + (w.min ? " is-min" : "")}
              onClick={() => {if (active) api.setMin(w.id, true);else api.setMin(w.id, false);}}>
                {ICON(r.icon)}<span>{r.title.split(" — ")[0]}</span>
              </div>);

          })}
        </div>
        <div className="tray">
          <span className="tray__ico" title="Network — LinkedIn">{II.Globe()}</span>
          <span className="tray__ico" title="Volume (muted)">{II.Volume()}</span>
          <span className="tray__ico" title="Security">{II.Shield()}</span>
          <Clock />
        </div>
      </div>
    </div>);

}

window.Shell = { Desktop };