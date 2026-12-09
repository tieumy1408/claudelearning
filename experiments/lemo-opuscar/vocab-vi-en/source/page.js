// ---------- the page: «Apple Secrets», bilingual vocabulary cut (Vietnamese narration, English key words) ----------
// One sheet: a question top-left, the big apple (line, then colour green → yellow → red, recorded on a swatch strip),
// the apple cut across (the star of seeds), an apple floating in a tub of water (¼ air), a seed → sprout → tree,
// and the title written last, bottom-right.
const CUE = {}; let VOC = null, CAM = [], DYN = [], SFX = [];

// an apple outline: round, a dip at the top where the stem sits, a slight dip at the bottom
function appleShape(cx, cy, R, n = 90, seed = 0) {
  const P = [];
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU;                                  // 0 = top, clockwise
    const dTop = Math.min(a, TAU - a), dBot = Math.abs(a - Math.PI);
    let r = R * (1 - 0.16 * Math.exp(-Math.pow(dTop / 0.32, 2)) - 0.05 * Math.exp(-Math.pow(dBot / 0.35, 2)));
    r *= 1 + 0.012 * Math.sin(a * 3 + seed);
    const sx = Math.sin(a), cy_ = -Math.cos(a);
    const wide = 1.07 - 0.07 * Math.max(0, -cy_);            // a little broader at the shoulders
    P.push([cx + sx * r * wide, cy + cy_ * r * 0.94]);
  }
  return P;
}
function appleHi(cx, cy, R) { return ell(cx - R * 0.42, cy - R * 0.38, R * 0.16, R * 0.08, -0.75, 0, TAU, 18); }
function star(cx, cy, ro, ri, rot = -Math.PI / 2) {
  const P = []; for (let k = 0; k < 10; k++) { const a = rot + k * Math.PI / 5, r = k % 2 ? ri : ro; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return P;
}
function seedDrop(cx, cy, ang, L, w) {   // a teardrop seed, point toward the centre
  const P = [], c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i <= 24; i++) { const u = i / 24 * TAU, x = Math.cos(u) * L, y = Math.sin(u) * w * (0.55 + 0.45 * Math.cos(u)); P.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return P;
}
function square(x, y, s) { return [[x, y], [x + s, y + 1], [x + s + 1, y + s], [x - 1, y + s - 1], [x, y + 2]]; }

// the drawing times below were written for the 44 s English cut; TM maps them onto this film (voice/cues.json tmap).
// NOMAP = true for the review, whose times come straight from cues.json.
let NOMAP = false;
function TM(t) {
  if (NOMAP) return t;
  const A = VOC.tmap; if (t <= A[0][0]) return t;
  for (let i = 1; i < A.length; i++) if (t <= A[i][0]) { const [a0, b0] = A[i - 1], [a1, b1] = A[i]; return b0 + (t - a0) / (a1 - a0) * (b1 - b0); }
  const [a, b] = A[A.length - 1]; return t + b - a;
}
function buildPage() {
  R = mulberry(20261208);
  // ================= S1 the question (0–3.6 s) =================
  const q = TXT("What's inside an apple?", 70, 150, 84, { f: 'CB', k: 0.8, jit: 0.5 }, 0.45, 2.1);
  const qc = q.T.chars, qx = (i0, i1) => [70 + qc[i0].ox - 6, 70 + qc[i1].ox + qc[i1].adv + 6];
  const [i0, i1] = qx(7, 12);
  BLOB([[i0, 112], [i1, 108], [i1 + 4, 166], [i0 - 2, 170]], C.mustard, { dx: 6, dy: 8, a: 0.85, amp: 2, ang: -0.2, sp: 9 }, 2.62, 0.3);
  PEN([[70, 186], [300, 182], [560, 188], [qx(22, 22)[1], 184]], { layer: 'coral', w: 4.2, ta: 0.05, tb: 0.2, wob: 0.6 }, 2.98, 0.32);

  // ================= S2 draw the apple (4.4–10 s) =================
  const ax = 420, ay = 560, AR = 225, apple = appleShape(ax, ay, AR);
  CUE.apple = [ax, ay, AR];
  circleStroke(ax, ay + 6, AR * 1.03, { layer: 'light', w: 1.4, p: 0.5, a0: -2.2 }, 4.75, 0.22);
  PEN([[ax, ay - AR - 40], [ax, ay + AR + 30]], { layer: 'light', w: 1.3, p: 0.5 }, 5.02, 0.1);
  const aStart = 30;   // start the outline just right of the top dip, the slow first real line
  PEN(apple.slice(aStart).concat(apple.slice(1, aStart + 4)), { w: 3.0, ta: 0.03, tb: 0.05, wob: 0.6 }, 5.25, 1.45);
  PEN(appleShape(ax, ay - AR * 0.84 + 4, AR * 0.12, 30).slice(4, 27).map(([x, y]) => [x, y + AR * 0.02]), { w: 1.6, p: 0.75, wob: 0.3 }, 6.8, 0.12);   // the dimple
  PEN(appleShape(ax, ay, AR).slice(52, 72).map(([x, y]) => [ax + (x - ax) * 0.86, ay + (y - ay) * 0.86]), { w: 1.7, p: 0.7, ta: 0.3, tb: 0.4 }, 7.0, 0.2);   // a shadow curve
  // the stem ("a little stem")
  const stem = bez([ax - 2, ay - AR * 0.8], [ax - 4, ay - AR - 20], [ax + 12, ay - AR - 50], [ax + 30, ay - AR - 68], 16);
  const stemB = stem.map(([x, y], i) => [x + 13 - i * 0.25, y + 2]);
  const stemPoly = stem.concat(stemB.slice().reverse());
  PEN(stem, { w: 2.6, ta: 0.05, tb: 0.1 }, 7.55, 0.22);
  PEN(stemB, { w: 2.4, ta: 0.05, tb: 0.1 }, 7.8, 0.2);
  PEN([stem[stem.length - 1], stemB[stemB.length - 1]], { w: 2.2, smooth: false }, 8.02, 0.05);
  // the leaf ("and a leaf")
  const leaf = leafParts(ax + 18, ay - AR - 30, -0.35, 190, 46, -0.14);
  drawLeaf(leaf, 8.4, 0.95);
  // colour: green ("Apples start out green")
  const hi = appleHi(ax, ay, AR);
  BLOB(apple, '#b8cf6e', { dx: 9, dy: 7, a: 0.92, holes: [hi], cuts: [stemPoly], ang: -0.55, sp: 13 }, 10.75, 0.85);
  BLOB(leaf.outline, C.leaf, { dx: 8, dy: 6, a: 0.9, ang: -0.9, sp: 10 }, 11.72, 0.22);
  BLOB(leaf.half, C.leafDk, { dx: 11, dy: 8, a: 0.5, ang: -0.9, sp: 11 }, 11.96, 0.1);
  BLOB(stemPoly, C.stem, { dx: 4, dy: 3, a: 0.88, ang: 0.9, sp: 6 }, 12.08, 0.12);
  // the swatch strip (vertical, right of the apple): one square per colour the apple passes through
  const sw = [[700, 360], [700, 470], [700, 580]], swS = 62;
  sw.forEach(([x, y], i) => PEN(square(x, y, swS), { w: 1.9, smooth: false, ta: 0.05, tb: 0.05, wob: 0.4 }, 12.25 + i * 0.12, 0.11));
  const swatch = (i, col, t0) => BLOB([[sw[i][0], sw[i][1]], [sw[i][0] + swS, sw[i][1]], [sw[i][0] + swS, sw[i][1] + swS], [sw[i][0], sw[i][1] + swS]], col, { dx: 7, dy: 6, a: 0.94, amp: 1.6, ang: -0.7, sp: 9 }, t0, 0.14);
  const swLabel = (i, s, t0) => TXT(s, sw[i][0] + swS + 18, sw[i][1] + swS * 0.68, 38, { f: 'CM', k: 0.8 }, t0, 0.3);
  swatch(0, '#b8cf6e', 12.7); swLabel(0, 'green', 12.86);
  // ripen: the same block re-registered ("they turn yellow, then red")
  BLOB(apple, '#efcf5e', { dx: 9, dy: 7, a: 0.92, holes: [hi], cuts: [stemPoly], ang: 0.5, sp: 13, replace: true }, 14.05, 0.5);
  swatch(1, '#efcf5e', 14.6); swLabel(1, 'yellow', 14.76);
  BLOB(apple, C.red, { dx: 9, dy: 7, a: 0.93, holes: [hi], cuts: [stemPoly], ang: -0.55, sp: 13, replace: true }, 15.1, 0.55);
  swatch(2, C.red, 15.7); swLabel(2, 'red', 15.86);
  // a darker shadow block on the right side, left half done (still drawing)
  BLOB(apple, '#a8352d', { dx: 9, dy: 7, a: 0.42, amp: 1, holes: [hi, ell(ax - AR * 0.32, ay - AR * 0.25, AR * 1.02, AR * 1.0, 0, 0, TAU, 40)], cuts: [stemPoly], ang: -0.55, sp: 12, stop: 0.7 }, 16.3, 0.35);

  // ================= S3 cut across, the star (18.2–27 s) =================
  // a dashed coral cut line across the middle of the big apple
  for (let k = 0; k < 9; k++) { const x0 = ax - AR * 1.25 + k * AR * 0.29; PEN([[x0, ay + 4 - k * 0.5], [x0 + AR * 0.17, ay + 3 - k * 0.5]], { layer: 'coral', w: 3.6, ta: 0.1, tb: 0.1, wob: 0.2 }, 19.0 + k * 0.075, 0.06); }
  TXT('cut', ax - AR * 1.25 - 78, ay + 14, 42, { f: 'CM', k: 0.8, layer: 'coral' }, 19.72, 0.2);
  // the cross-section, seen from the cut face
  const kx = 1085, ky = 520, KR = 205;
  const outer = ell(kx, ky, KR, KR * 0.96, 0.2, 0, TAU, 80, 0.02);
  const inner = ell(kx, ky, KR * 0.92, KR * 0.88, 0.2, 0, TAU, 80, 0.02);
  CUE.cross = [kx, ky, KR];
  PEN(ell(kx, ky, KR + 14, KR * 0.96 + 12, 0, 1, 1 + TAU, 40), { layer: 'light', w: 1.3, p: 0.5 }, 20.55, 0.1);
  PEN(outer.slice(10).concat(outer.slice(1, 14)), { w: 2.9, ta: 0.04, tb: 0.06, wob: 0.5 }, 20.68, 0.42);
  PEN(inner.slice(30).concat(inner.slice(1, 32)), { w: 1.6, p: 0.75, ta: 0.05, tb: 0.1, wob: 0.4 }, 21.12, 0.25);
  // (near-silence 21.4–22.6: the stylus lifts away)
  const S5 = star(kx, ky, KR * 0.46, KR * 0.2), core = star(kx, ky, KR * 0.5, KR * 0.24);
  CUE.star = 22.6;
  PEN(S5.concat([S5[0]]), { w: 2.6, smooth: false, ta: 0.02, tb: 0.04, wob: 0.4 }, 22.6, 0.5);
  const seeds = [];
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5, r = KR * 0.3; seeds.push(seedDrop(kx + Math.cos(a) * r, ky + Math.sin(a) * r, a, KR * 0.1, KR * 0.07)); }
  seeds.forEach((s, k) => PEN(s, { w: 2.1, ta: 0.05, tb: 0.05, wob: 0.3 }, 23.15 + k * 0.1, 0.09));
  // colour: skin ring red, flesh cream, the star pale green, seeds brown
  BLOB(outer, C.red, { dx: 7, dy: 6, a: 0.93, holes: [ell(kx, ky, KR * 0.9, KR * 0.86, 0.2, 0, TAU, 60)], ang: -0.6, sp: 12 }, 23.75, 0.3);
  BLOB(inner, '#f6e4ae', { dx: 7, dy: 6, a: 0.9, holes: [core], ang: -0.6, sp: 13 }, 24.08, 0.32);
  BLOB(core, '#dfe3a4', { dx: 6, dy: 5, a: 0.9, holes: seeds, ang: 0.6, sp: 9 }, 24.42, 0.16);
  seeds.forEach((s, k) => BLOB(s, '#6b3f26', { dx: 4, dy: 3, a: 0.92, amp: 0.8, ang: 1.0, sp: 5 }, 24.6 + k * 0.05, 0.05));
  // "five points": coral numbers by each point, then the note
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5, r = KR * 0.66; TXT(String(k + 1), kx + Math.cos(a) * r - 9, ky + Math.sin(a) * r + 14, 40, { f: 'CB', k: 0.85, layer: 'coral' }, 24.95 + k * 0.14, 0.1); }
  arrow([[kx + KR + 120, ky - KR + 10], [kx + KR + 60, ky - KR + 40], [kx + KR * 0.62, ky - KR * 0.55]], { w: 4.2, head: 20 }, 25.8, 0.35);
  TXT('a star!', kx + KR + 50, ky - KR - 6, 52, { f: 'CB', k: 0.82 }, 26.2, 0.35);

  // ================= S4 it floats (27–32.6 s) =================
  const bx = 1600, wl = 545;
  const wallL = bez([1420, 420], [1422, 600], [1430, 720], [1470, 765], 16), wallR = bez([1780, 420], [1778, 600], [1770, 720], [1730, 765], 16);
  const bottom = [[1470, 765], [1600, 772], [1730, 765]];
  PEN([[1400, 420], [1440, 420]], { w: 2.0 }, 27.45, 0.06); PEN([[1760, 420], [1800, 420]], { w: 2.0 }, 27.52, 0.06);
  PEN(wallL, { w: 2.7, ta: 0.03, tb: 0.06 }, 27.6, 0.3);
  PEN(bottom, { w: 2.6 }, 27.92, 0.16);
  PEN(wallR.slice().reverse(), { w: 2.7, ta: 0.06, tb: 0.03 }, 28.1, 0.3);
  const xOn = (P, y) => { for (let i = 1; i < P.length; i++) if ((P[i - 1][1] - y) * (P[i][1] - y) <= 0) { const u = (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u; } return P[P.length - 1][0]; };
  const water = [[xOn(wallL, wl), wl]];
  for (let k = 1; k < 16; k++) water.push([lerp(xOn(wallL, wl), xOn(wallR, wl), k / 16), wl + Math.sin(k * 1.3) * 3]);
  water.push([xOn(wallR, wl), wl]); wallR.filter(p => p[1] > wl).forEach(p => water.push([p[0] - 3, p[1]])); bottom.slice().reverse().forEach(p => water.push([p[0], p[1] - 3])); wallL.filter(p => p[1] > wl).reverse().forEach(p => water.push([p[0] + 3, p[1]]));
  // the small apple, floating
  const fR = 92, fy = 592, fap = appleShape(bx, fy, fR, 60, 2);
  OCC(fap, 28.45);
  PEN(fap.slice(14).concat(fap.slice(1, 16)), { w: 2.5, ta: 0.05, tb: 0.06, wob: 0.5 }, 28.45, 0.5);
  const fst = bez([bx, fy - fR * 0.8], [bx - 2, fy - fR - 10], [bx + 6, fy - fR - 22], [bx + 14, fy - fR - 30], 10);
  PEN(fst, { w: 2.4, ta: 0.05, tb: 0.1 }, 28.98, 0.12);
  BLOB(fap, C.red, { dx: 6, dy: 5, a: 0.93, holes: [appleHi(bx, fy, fR)], ang: -0.6, sp: 9 }, 29.12, 0.22);
  // the water line, over the apple's front, then the water block (multiply: the apple shows through, darker)
  const wline = water.slice(0, 17);
  PEN(wline.filter(([x]) => x < bx - fR * 1.02), { w: 2.0, p: 0.85, ta: 0.05, tb: 0.05 }, 29.38, 0.12);
  PEN(wline.filter(([x]) => x > bx + fR * 1.02), { w: 2.0, p: 0.85, ta: 0.05, tb: 0.05 }, 29.52, 0.12);
  BLOB(water, '#a9cfdc', { dx: 6, dy: 5, a: 0.7, ang: 0.15, sp: 14 }, 29.66, 0.4);
  // "about ¼ air": tiny air pockets inside the apple, the note with a leader
  [[bx - 30, fy - 20, 7], [bx + 18, fy - 34, 5], [bx + 30, fy + 6, 8], [bx - 8, fy + 24, 5], [bx - 40, fy + 30, 4]].forEach(([x, y, r], k) => circleStroke(x, y, r, { w: 1.4, p: 0.8, wob: 0.2 }, 30.1 + k * 0.05, 0.05));
  PEN([[bx + 40, fy - 30], [bx + 120, fy - 150], [bx + 150, fy - 170]], { w: 1.6, p: 0.8, wob: 0.3 }, 30.4, 0.14);
  TXT('about ¼ air', bx + 70, fy - 186, 46, { f: 'CM', k: 0.82 }, 30.56, 0.4);
  // "That's why it floats!": ripples on the water line, a coral up-arrow
  [[-1, 0], [1, 0]].forEach(([sg], k) => { const x0 = bx + sg * (fR + 26); PEN([[x0, wl - 6], [x0 + sg * 30, wl - 10], [x0 + sg * 60, wl - 6]], { layer: 'coral', w: 2.6, ta: 0.2, tb: 0.2, wob: 0.3 }, 31.05 + k * 0.1, 0.12);
    PEN([[x0 + sg * 12, wl - 20], [x0 + sg * 40, wl - 26], [x0 + sg * 70, wl - 20]], { layer: 'coral', w: 2.2, ta: 0.2, tb: 0.2, wob: 0.3 }, 31.27 + k * 0.1, 0.12); });
  TXT('it floats!', 1450, 830, 50, { f: 'CB', k: 0.82 }, 31.5, 0.38);
  CUE.float = 31.05;

  // ================= S5 seed → sprout → tree (33.4–38 s) =================
  const sy = 930;
  const sd = seedDrop(880, sy - 10, Math.PI * 0.85, 26, 18);
  PEN(sd, { w: 2.4, ta: 0.05, tb: 0.05, wob: 0.3 }, 33.9, 0.28);
  BLOB(sd, '#6b3f26', { dx: 4, dy: 4, a: 0.92, amp: 1, ang: 1.0, sp: 6 }, 34.22, 0.12);
  arrow([[925, sy - 10], [960, sy - 16], [1000, sy - 10]], { w: 3.8, head: 16 }, 34.5, 0.3);
  PEN([[1010, sy + 22], [1050, sy + 20], [1100, sy + 23]], { w: 2.0, p: 0.85 }, 34.9, 0.12);   // ground
  const sp = bez([1055, sy + 20], [1052, sy], [1058, sy - 30], [1055, sy - 52], 10);
  PEN(sp, { w: 2.3, ta: 0.05, tb: 0.2 }, 35.05, 0.18);
  const l1 = leafParts(1055, sy - 50, -2.5, 52, 16, 0.12), l2 = leafParts(1055, sy - 50, -0.65, 56, 17, -0.12);
  drawLeaf(l1, 35.25, 0.24); drawLeaf(l2, 35.5, 0.24);
  BLOB(l1.outline, C.leaf, { dx: 5, dy: 4, a: 0.9, ang: -0.9, sp: 6 }, 35.76, 0.06); BLOB(l2.outline, C.leaf, { dx: 5, dy: 4, a: 0.9, ang: -0.9, sp: 6 }, 35.83, 0.06);
  arrow([[1115, sy - 10], [1150, sy - 16], [1190, sy - 10]], { w: 3.8, head: 16 }, 35.95, 0.3);
  // the little tree
  const tx_ = 1275, trunk = [[tx_ - 12, sy + 22], [tx_ - 8, sy - 40], [tx_ - 30, sy - 78], [tx_ - 18, sy - 82], [tx_ + 2, sy - 52], [tx_ + 22, sy - 84], [tx_ + 32, sy - 78], [tx_ + 10, sy - 40], [tx_ + 14, sy + 22]];
  PEN(trunk, { w: 2.5, smooth: false, ta: 0.04, tb: 0.04, wob: 0.5 }, 36.3, 0.32);
  const cano = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = 82 * (1 + 0.09 * Math.sin(a * 7)); cano.push([tx_ + Math.cos(a) * r * 1.15, sy - 150 + Math.sin(a) * r * 0.8]); }
  OCC(cano, 36.62);
  PEN(cano, { w: 2.5, ta: 0.04, tb: 0.06, wob: 0.6 }, 36.62, 0.42);
  BLOB(cano, '#9fbf6e', { dx: 8, dy: 6, a: 0.9, ang: -0.7, sp: 12 }, 37.06, 0.26);
  BLOB(trunk, C.stem, { dx: 5, dy: 4, a: 0.88, cuts: [cano], ang: 0.9, sp: 7 }, 37.34, 0.1);
  [[tx_ - 40, sy - 160], [tx_ + 30, sy - 190], [tx_ + 55, sy - 130], [tx_ - 10, sy - 115]].forEach(([x, y], k) => {
    circleStroke(x, y, 11, { w: 1.8, wob: 0.2 }, 37.48 + k * 0.08, 0.06);
    BLOB(ell(x, y, 11, 11, 0, 0, TAU, 16), C.red, { dx: 3, dy: 3, a: 0.93, amp: 0.6, sp: 4 }, 37.54 + k * 0.08, 0.04); });

  // ================= S6 the whole page, the title written last (38–44 s) =================
  const title = TXT('Apple Secrets', 1365, 1030, 94, { f: 'CB', k: 0.8, jit: 0.5 }, 39.55, 1.15);
  const tc = title.T.chars, tw = (j0, j1) => [1365 + tc[j0].ox - 6, 1365 + tc[j1].ox + tc[j1].adv + 6];
  const [u0, u1] = tw(0, 4);
  BLOB([[u0, 984], [u1, 980], [u1 + 4, 1046], [u0 - 2, 1050]], C.mustard, { dx: 6, dy: 8, a: 0.85, amp: 2, ang: -0.2, sp: 9 }, 40.8, 0.3);
  PEN([[1365, 1064], [1600, 1060], [1365 + title.T.tot, 1066]], { layer: 'coral', w: 4.2, ta: 0.05, tb: 0.2, wob: 0.6 }, 41.15, 0.32);
  CUE.done = 41.5;

  // ================= camera =================
  // k: d drift · g gesture (quick start, settles) · i push in (accelerating) · c cut · p punch
  CAM = [
    { t: 0.00, x: 420, y: 160, z: 2.05, r: -2.0, k: 'd' },
    { t: 3.40, x: 440, y: 162, z: 2.0, r: -1.8, k: 'd' },
    { t: 4.45, x: 430, y: 520, z: 1.52, r: -1.2, k: 'g' },           // to the empty page under the question
    { t: 9.80, x: 440, y: 525, z: 1.56, r: -1.0, k: 'd' },
    { t: 10.65, x: 530, y: 545, z: 1.42, r: 0.8, k: 'g' },           // take in the swatch strip
    { t: 16.60, x: 540, y: 548, z: 1.45, r: 0.6, k: 'd' },
    { t: 17.70, x: 470, y: 560, z: 1.5, r: -0.4, k: 'g' },           // back to the apple: the cut line
    { t: 19.85, x: 475, y: 560, z: 1.52, r: -0.4, k: 'd' },
    { t: 20.60, x: 1085, y: 515, z: 1.55, r: 2.4, k: 'g' },          // two-finger turn to the cross-section
    { t: 22.55, x: 1088, y: 515, z: 1.6, r: 2.2, k: 'd' },           // (near-silence)
    { t: 22.75, x: 1085, y: 520, z: 1.95, r: 2.2, k: 'p' },          // the star: a punch in
    { t: 25.40, x: 1090, y: 520, z: 1.9, r: 2.0, k: 'd' },
    { t: 26.10, x: 1170, y: 470, z: 1.6, r: 1.2, k: 'g' },           // make room for the note
    { t: 26.95, x: 1172, y: 470, z: 1.6, r: 1.1, k: 'd' },
    { t: 27.55, x: 1600, y: 600, z: 1.45, r: -1.2, k: 'g' },         // pan right to the tub
    { t: 32.70, x: 1595, y: 605, z: 1.48, r: -1.0, k: 'd' },
    { t: 33.75, x: 1090, y: 860, z: 1.75, r: 1.0, k: 'g' },          // tilt down to the seed row
    { t: 38.00, x: 1100, y: 862, z: 1.7, r: 0.8, k: 'd' },
    { t: 39.30, x: 960, y: 560, z: 1.0, r: 0.0, k: 'g' }];            // pinch out: the whole page
  CAM = CAM.map(k => ({ ...k, t: TM(k.t) }));
  CUE.star = TM(CUE.star); CUE.float = TM(CUE.float); CUE.done = TM(CUE.done);
  buildReview();
  CAM.forEach((b, i) => { if (i && (b.k === 'g' || b.k === 'p' || b.k === 'i') && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: b.k === 'p' ? 'punch' : 'gesture', d: b.t - CAM[i - 1].t, pan: 0 }); });
  SFX.push({ t: CUE.star, type: 'star', d: 0, pan: 0 }, { t: CUE.float, type: 'plip', d: 0, pan: 0.4 }, { t: TM(30.1), type: 'bubbles', d: TM(30.5) - TM(30.1), pan: 0.4 });
}

// ================= the review: each key word written by its drawing, English then Vietnamese =================
// where each word goes on the page, and where the camera looks (world units)
const TAGS = {
  e02: { en: [170, 880], vi: [172, 934], cam: [400, 700, 1.3] },
  e03: { en: [645, 282], vi: [647, 330], cam: [560, 340, 1.6] },
  e04: { en: null, vi: [698, 454], cam: [760, 470, 1.75] },
  e05: { en: null, vi: [698, 564], cam: [760, 540, 1.75] },
  e06: { en: null, vi: [698, 674], cam: [760, 610, 1.75] },
  e07: { en: null, vi: [1352, 258], cam: [1290, 360, 1.55] },
  e08: { en: [1795, 600], vi: [1797, 648], cam: [1620, 620, 1.45] },
  e09: { en: [815, 996], vi: [817, 1042], cam: [930, 900, 1.6] },
  e10: { en: [1010, 788], vi: [1012, 836], cam: [1130, 820, 1.55] }};
function buildReview() {
  NOMAP = true;
  const RV = VOC.review, last = VOC.clips[VOC.clips.length - 1];
  RV.forEach((r, i) => {
    const g = TAGS[r.id], [cx, cy, cz] = g.cam, rot = [-1.2, 1.0, 0.6, 0.6, 0.6, -0.8, 1.2, -0.6, 0.9][i];
    CAM.push({ t: r.cam, x: CAM[CAM.length - 1].x, y: CAM[CAM.length - 1].y, z: CAM[CAM.length - 1].z, r: CAM[CAM.length - 1].r, k: 'd' });
    CAM.push({ t: r.cam + r.move, x: cx, y: cy, z: cz, r: rot, k: 'g' });
    CAM.push({ t: r.end - 0.02, x: cx + 4, y: cy + 2, z: cz * 1.02, r: rot * 0.9, k: 'd' });
    const ed = VOC.dur[r.id], vd = VOC.dur['m' + r.id.slice(1)];
    let enBox = null;
    if (g.en) { const e = TXT(r.en.toLowerCase(), g.en[0], g.en[1], 56, { f: 'CB', k: 0.82 }, r.en_t, Math.max(0.3, ed * 0.8)); enBox = [g.en[0], g.en[0] + e.T.tot, g.en[1] + 12]; }
    TXT(r.vi, g.vi[0], g.vi[1], r.id === 'e04' || r.id === 'e05' || r.id === 'e06' ? 30 : 44, { f: 'PH', k: 0.85, layer: 'coral' }, r.vi_t, Math.max(0.3, vd * 0.85));
    // the second English: a coral underline under the English word (for the colours and the star, under the word already on the page)
    const UL = { e04: [780, 852, 414], e05: [780, 864, 524], e06: [780, 826, 634], e07: [1340, 1490, 322] }[r.id] || enBox;
    PEN([[UL[0], UL[2]], [(UL[0] + UL[1]) / 2, UL[2] - 3], [UL[1], UL[2] + 1]], { layer: 'coral', w: 3.6, ta: 0.05, tb: 0.2, wob: 0.5 }, r.en2_t, 0.3);
  });
  // "Giỏi lắm!": pinch out to the whole page
  CAM.push({ t: last.t - 0.1, x: CAM[CAM.length - 1].x, y: CAM[CAM.length - 1].y, z: CAM[CAM.length - 1].z, r: CAM[CAM.length - 1].r, k: 'd' });
  CAM.push({ t: last.t + 1.3, x: 960, y: 560, z: 1.0, r: 0.0, k: 'g' });
  CAM.push({ t: FULL, x: 960, y: 560, z: 1.0, r: 0.0, k: 'd' });
  NOMAP = false;
}
