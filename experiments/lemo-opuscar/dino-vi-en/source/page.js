// ---------- the page: «Dinosaur Days», bilingual vocabulary cut (Vietnamese narration, English key words) ----------
// One sheet: a question top-left, then the land (ground, a tall tree, a volcano), an egg that cracks, a long-neck
// dinosaur built body → neck → tail, the volcano coloured and smoking, a footprint with a child sitting in it,
// a bone under the ground, and the title written last, bottom-right. All shapes are drawn for this film (original design).
Object.assign(C, { leaf: '#4fbf4a', leafDk: '#2f9a3e', stem: '#b5773d', red: '#ff3b2f', orange: '#ff8a1c', mustard: '#ffcc33', coral: '#f0603a' });
const CUE = {}; let VOC = null, CAM = [], DYN = [], SFX = [];

// times in this file are film seconds; TM is the identity (voice/cues.json tmap), kept to match the engine patch
let NOMAP = false;
function TM(t) {
  if (NOMAP) return t;
  const A = VOC.tmap; if (t <= A[0][0]) return t;
  for (let i = 1; i < A.length; i++) if (t <= A[i][0]) { const [a0, b0] = A[i - 1], [a1, b1] = A[i]; return b0 + (t - a0) / (a1 - a0) * (b1 - b0); }
  const [a, b] = A[A.length - 1]; return t + b - a;
}
// a band along a centre line: width w(u) at u ∈ [0, 1]; returns the two edges and the closed outline
function band(mid, w) {
  const A = [], B = [], n = mid.length;
  for (let i = 0; i < n; i++) {
    const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = w(i / (n - 1)) / 2;
    A.push([mid[i][0] + nx * h, mid[i][1] + ny * h]); B.push([mid[i][0] - nx * h, mid[i][1] - ny * h]);
  }
  return { A, B, poly: A.concat(B.slice().reverse()) };
}
const inEll = (cx, cy, rx, ry) => ([x, y]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
const outside = (P, inside) => {          // the part of a line after it leaves a shape (the crossing found by bisection)
  let i = 0; while (i < P.length - 1 && inside(P[i])) i++; if (i === 0) return P;
  let a = P[i - 1], b = P[i]; for (let k = 0; k < 20; k++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (inside(m)) a = m; else b = m; }
  return [b].concat(P.slice(i));
};
function eggShape(cx, cy, rx, ry, n = 60) {
  const P = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; P.push([cx + Math.sin(a) * rx * (1 - 0.14 * Math.cos(a)), cy - Math.cos(a) * ry]); } return P;
}
function boneShape(cx, cy, L, h, r) {      // a cartoon bone: a shaft and two round knobs at each end
  const P = [], k = h / 2 + r * 0.45, xr = cx + L / 2, xl = cx - L / 2;
  const arc = (x, y, a0, a1) => { for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } };
  P.push([xl + r, cy - h / 2], [xr - r, cy - h / 2]);
  arc(xr, cy - k, Math.PI - 0.4, TAU + 0.7); arc(xr, cy + k, -0.7, Math.PI + 0.4);
  P.push([xr - r, cy + h / 2], [xl + r, cy + h / 2]);
  arc(xl, cy + k, -0.4, Math.PI + 0.7); arc(xl, cy - k, Math.PI - 0.7, TAU + 0.4);
  return P;
}
function buildPage() {
  R = mulberry(20261209);
  const GY = 770;                                                     // the ground line
  // ================= S1 the question (0–3.3 s) =================
  const q = TXT('Who lived here, long ago?', 70, 150, 84, { f: 'CB', k: 0.8, jit: 0.5 }, 0.45, 2.0);
  const qc = q.T.chars, qx = (i0, i1) => [70 + qc[i0].ox - 6, 70 + qc[i1].ox + qc[i1].adv + 6];
  const [i0, i1] = qx(15, 22);
  BLOB([[i0, 112], [i1, 108], [i1 + 4, 166], [i0 - 2, 170]], C.mustard, { dx: 6, dy: 8, a: 0.85, amp: 2, ang: -0.2, sp: 9 }, 2.5, 0.3);
  PEN([[70, 186], [400, 182], [qx(24, 24)[1], 186]], { layer: 'coral', w: 4.2, ta: 0.05, tb: 0.2, wob: 0.6 }, 2.85, 0.32);

  // ================= S2 the land: ground, grass, tree, volcano (3.5–6.8 s) =================
  const ground = []; for (let k = 0; k <= 24; k++) ground.push([40 + k * 77, GY + Math.sin(k * 1.7) * 3]);
  PEN(ground, { w: 2.6, ta: 0.03, tb: 0.05, wob: 0.8 }, 3.6, 0.8);
  [130, 470, 610, 1080, 1180, 1530].forEach((x, k) => PEN([[x - 12, GY - 2], [x - 4, GY - 26], [x, GY - 4], [x + 6, GY - 30], [x + 12, GY - 2]], { w: 1.6, smooth: false, p: 0.8, wob: 0.3 }, 4.45 + k * 0.05, 0.05));
  // the tall tree (right of the dinosaur: its leaves are what the long neck reaches)
  const TX = 1420;
  const trunk = [[TX - 22, GY + 2], [TX - 16, 520], [TX - 14, 360], [TX + 14, 360], [TX + 18, 520], [TX + 24, GY + 2]];
  PEN(trunk, { w: 2.5, ta: 0.04, tb: 0.04, wob: 0.5 }, 4.8, 0.4);
  const cano = []; for (let i = 0; i <= 70; i++) { const a = i / 70 * TAU, r = 1 + 0.08 * Math.sin(a * 8) + 0.03 * Math.sin(a * 3); cano.push([TX + Math.cos(a) * 150 * r, 250 + Math.sin(a) * 108 * r]); }
  OCC(cano, 5.2);
  PEN(cano, { w: 2.5, ta: 0.04, tb: 0.06, wob: 0.6 }, 5.2, 0.5);
  BLOB(cano, '#5cc43f', { dx: 8, dy: 6, a: 0.95, ang: -0.7, sp: 13 }, 5.75, 0.3);
  BLOB(trunk, C.stem, { dx: 5, dy: 4, a: 0.88, cuts: [cano], ang: 0.9, sp: 7 }, 6.08, 0.12);
  // a pale sky behind everything above the ground, and a sun
  const SX = 1110, SY = 125;
  circleStroke(SX, SY, 46, { w: 2.4, wob: 0.3 }, 6.5, 0.18);
  BLOB(ell(SX, SY, 46, 46, 0, 0, TAU, 30), '#ffd23a', { dx: 4, dy: 4, a: 0.97, ang: -0.6, sp: 9 }, 6.68, 0.15);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.2; PEN([[SX + Math.cos(a) * 62, SY + Math.sin(a) * 62], [SX + Math.cos(a) * 86, SY + Math.sin(a) * 86]], { layer: 'coral', w: 3.2, ta: 0.1, tb: 0.2 }, 6.84 + k * 0.025, 0.025); }
  // the volcano (outline now, colour when the narration gets there)
  const volc = [[1590, GY], [1650, 620], [1700, 470], [1722, 452], [1750, 462], [1778, 450], [1800, 468], [1850, 610], [1915, GY]];
  PEN(volc, { w: 2.7, ta: 0.04, tb: 0.05, wob: 0.5 }, 6.2, 0.5);

  // ================= S3 the egg (7.2–13 s) =================
  const EX = 280, EY = 680, egg = eggShape(EX, EY, 72, 96);
  CUE.egg = [EX, EY];
  PEN(ell(EX, EY + 6, 90, 112, 0, 1, 1 + TAU, 40), { layer: 'light', w: 1.3, p: 0.5 }, 7.35, 0.12);
  PEN(egg.slice(8).concat(egg.slice(1, 11)), { w: 2.9, ta: 0.04, tb: 0.06, wob: 0.5 }, 7.55, 0.75);
  OCC(egg.map(([x, y]) => [x + 7, y + 6]), 8.4, []); BLOB(egg, '#fff1c9', { dx: 7, dy: 6, a: 0.96, holes: [ell(EX - 30, EY - 45, 14, 8, -0.7, 0, TAU, 16)], ang: -0.6, sp: 11 }, 8.4, 0.4);
  [[EX + 25, EY - 30, 13], [EX - 22, EY + 30, 10], [EX + 30, EY + 45, 8], [EX - 40, EY - 5, 7]].forEach(([x, y, r], k) =>
    BLOB(ell(x, y, r, r * 0.8, 0.4, 0, TAU, 16), ['#4fb3ff', '#ff7fae', '#4fb3ff', '#ff7fae'][k], { dx: 3, dy: 3, a: 0.95, amp: 0.6, sp: 4 }, 8.85 + k * 0.07, 0.06));
  // "Ơ kìa, quả trứng nứt ra rồi!": the crack, then pop lines
  CUE.crack = 11.3;
  const crack = [[EX - 66, EY - 4], [EX - 44, EY - 18], [EX - 24, EY + 4], [EX - 2, EY - 20], [EX + 20, EY + 2], [EX + 42, EY - 16], [EX + 64, EY - 6]];
  PEN(crack, { w: 2.8, smooth: false, ta: 0.02, tb: 0.04, wob: 0.2 }, 11.3, 0.4);
  [[-1, -1], [1, -1], [-1, 0.2], [1, 0.2]].forEach(([sx, sy], k) => { const x0 = EX + sx * 95, y0 = EY - 70 + sy * 60;
    PEN([[x0, y0], [x0 + sx * 26, y0 - 18]], { layer: 'coral', w: 3.2, ta: 0.1, tb: 0.2, wob: 0.2 }, 11.85 + k * 0.06, 0.08); });

  // ================= S4 the dinosaur: body, legs (14.3–17.4 s) =================
  const BX = 760, BY = 560, BRX = 235, BRY = 140, inBody = inEll(BX, BY, BRX - 2, BRY - 2);
  const body = ell(BX, BY, BRX, BRY, -0.05, 0, TAU, 80, 0.015);
  CUE.dino = 14.3;
  PEN(body.slice(10).concat(body.slice(1, 14)), { w: 3.0, ta: 0.03, tb: 0.05, wob: 0.6 }, 14.3, 0.9);
  // legs: two far (behind, darker), two near (in front, joined to the body)
  const legX = [[620, false], [700, true], [850, false], [930, true]], legs = [];
  legX.forEach(([x, near], k) => {
    const yTop = BY + BRY * Math.sqrt(Math.max(0, 1 - ((x - BX) / BRX) ** 2)) - 40, w = near ? 62 : 54;
    const L = [[x - w / 2, yTop], [x - w / 2 - 3, GY - 4], [x - w / 2 + 2, GY + 6], [x + w / 2 - 2, GY + 6], [x + w / 2 + 3, GY - 4], [x + w / 2, yTop]];
    legs.push({ L, near, x, w });
  });
  let t = 15.25;
  legs.filter(g => !g.near).concat(legs.filter(g => g.near)).forEach(g => {
    if (g.near) OCC(g.L, t, ['graph'], false);
    PEN(outside(g.L.slice(0, 3), inBody), { w: 2.6, ta: 0.04, tb: 0.04, wob: 0.4 }, t, 0.16);
    PEN(g.L.slice(2, 4), { w: 2.4, ta: 0.04, tb: 0.04 }, t + 0.16, 0.06);
    PEN(outside(g.L.slice(3).reverse(), inBody).reverse(), { w: 2.6, ta: 0.04, tb: 0.04, wob: 0.4 }, t + 0.22, 0.16);
    if (g.near) [-1, 0, 1].forEach((s, j) => PEN(ell(g.x + s * 17, GY - 2, 8, 9, 0, Math.PI, TAU, 10), { w: 1.6, p: 0.8, wob: 0.1 }, t + 0.4 + j * 0.03, 0.03));
    t += 0.24;
  });
  const DINO = '#5cc26a', DINO_DK = '#2f9a5a', BELLY = '#ffe066';
  const nearL = legs.filter(g => g.near).map(g => g.L);
  legs.forEach(g => OCC(g.L.map(([x, y]) => [x + 5, y + 4]), 16.35, []));
  legs.filter(g => !g.near).forEach(g => BLOB(g.L, DINO_DK, { dx: 5, dy: 4, a: 0.95, cuts: [body], ang: 0.9, sp: 8 }, 16.35, 0.12));
  OCC(body.map(([x, y]) => [x + 8, y + 7]), 16.5, []); BLOB(body, DINO, { dx: 8, dy: 7, a: 0.96, ang: -0.55, sp: 13 }, 16.5, 0.45);
  legs.filter(g => g.near).forEach(g => BLOB(g.L, DINO, { dx: 5, dy: 4, a: 0.96, cuts: [body], ang: 0.9, sp: 8 }, 16.95, 0.12));
  const belly = ell(BX + 10, BY + 72, 175, 50, -0.03, 0, TAU, 40);
  BLOB(belly, BELLY, { dx: 4, dy: 3, a: 0.85, amp: 1, ang: 0.2, sp: 10 }, 17.1, 0.25);

  // ================= S5 the long neck and the head; leaves (18.4–22 s) =================
  const neckMid = bez([880, 480], [985, 410], [1080, 270], [1200, 248], 30);
  const neck = band(neckMid, u => 92 - 50 * u);
  const HX = 1238, HY = 236, head = ell(HX, HY, 60, 37, -0.12, 0, TAU, 40), inHead = inEll(HX, HY, 58, 35);
  OCC(neck.poly, 18.4, ['graph'], false);
  const cutNeck = P => { const o = outside(P, inBody); let j = o.length; while (j > 1 && inHead(o[j - 1])) j--; return o.slice(0, Math.min(o.length, j + 1)); };
  PEN(cutNeck(neck.A), { w: 2.9, ta: 0.04, tb: 0.06, wob: 0.5 }, 18.45, 0.45);
  PEN(cutNeck(neck.B), { w: 2.8, ta: 0.04, tb: 0.06, wob: 0.5 }, 18.95, 0.45);
  OCC(head, 19.45, ['graph'], false);
  PEN(head.slice(30).concat(head.slice(1, 32)), { w: 2.8, ta: 0.04, tb: 0.06, wob: 0.4 }, 19.45, 0.45);
  circleStroke(HX + 14, HY - 10, 6, { w: 2.2, wob: 0.1 }, 19.95, 0.08);
  BLOB(ell(HX + 14, HY - 10, 5, 5, 0, 0, TAU, 12), C.graphite, { dx: 0, dy: 0, a: 0.95, amp: 0.3, sp: 3 }, 20.04, 0.04);
  PEN(bez([HX + 20, HY + 12], [HX + 34, HY + 20], [HX + 48, HY + 16], [HX + 56, HY + 6], 10), { w: 2.0, ta: 0.1, tb: 0.2, p: 0.9 }, 20.1, 0.14);
  circleStroke(HX + 44, HY - 16, 2.5, { w: 1.6, wob: 0 }, 20.26, 0.03);
  OCC(neck.poly.map(([x, y]) => [x + 7, y + 6]), 20.35, []); BLOB(neck.poly, DINO, { dx: 7, dy: 6, a: 0.96, amp: 0, cuts: [head], ang: -0.9, sp: 11 }, 20.35, 0.32);
  OCC(head.map(([x, y]) => [x + 6, y + 5]), 20.7, []); BLOB(head, DINO, { dx: 6, dy: 5, a: 0.96, holes: [ell(HX + 14, HY - 10, 9, 9, 0, 0, TAU, 14)], ang: -0.6, sp: 9 }, 20.7, 0.14);
  // a leafy twig from the tree, in its mouth
  const lf1 = leafParts(HX + 58, HY + 8, -0.35, 70, 18, 0.1), lf2 = leafParts(HX + 58, HY + 8, 0.45, 60, 16, -0.1);
  drawLeaf(lf1, 21.0, 0.3); drawLeaf(lf2, 21.3, 0.28);
  BLOB(lf1.outline, C.leaf, { dx: 5, dy: 4, a: 0.95, ang: -0.9, sp: 6 }, 21.6, 0.08); BLOB(lf2.outline, C.leaf, { dx: 5, dy: 4, a: 0.95, ang: -0.9, sp: 6 }, 21.68, 0.08);
  // "thật dài": a coral measuring arc along the neck
  arrow(bez([905, 400], [975, 340], [1050, 230], [1150, 182], 20), { w: 3.6, head: 18 }, 21.85, 0.4);

  // ================= S6 the tail; spots (23.5–27 s) =================
  const tailMid = bez([600, 548], [470, 540], [360, 500], [205, 430], 30);
  const tail = band(tailMid, u => 104 * Math.pow(1 - u, 1.15) + 5);
  OCC(tail.poly, 23.5, ['graph'], false);
  PEN(outside(tail.A, inBody), { w: 2.9, ta: 0.04, tb: 0.04, wob: 0.5 }, 23.55, 0.45);
  PEN(outside(tail.B, inBody), { w: 2.8, ta: 0.04, tb: 0.04, wob: 0.5 }, 24.05, 0.45);
  OCC(tail.poly.map(([x, y]) => [x + 7, y + 6]), 24.6, []); BLOB(tail.poly, DINO, { dx: 7, dy: 6, a: 0.96, amp: 0, ang: 0.5, sp: 11 }, 24.6, 0.3);
  // "giữ thăng bằng": a coral see-saw under the body, tail and neck at either end
  PEN([[BX - 6, GY + 34], [BX + 6, GY + 34]], { layer: 'coral', w: 3, smooth: false }, 25.15, 0.04);
  PEN([[BX - 20, GY + 50], [BX, GY + 22], [BX + 20, GY + 50], [BX - 20, GY + 50]], { layer: 'coral', w: 3.2, smooth: false, ta: 0.02, tb: 0.02 }, 25.2, 0.2);
  PEN([[BX - 300, GY + 20], [BX, GY + 22], [BX + 300, GY + 24]], { layer: 'coral', w: 3.6, ta: 0.05, tb: 0.05, wob: 0.3 }, 25.45, 0.3);
  // spots on the back
  [[BX - 120, BY - 80, 26], [BX - 40, BY - 104, 22], [BX + 50, BY - 100, 24], [BX + 135, BY - 74, 18], [BX - 60, BY - 40, 14], [BX + 80, BY - 45, 15], [460, 505, 14], [1040, 330, 12]].forEach(([x, y, r], k) =>
    BLOB(ell(x, y, r, r * 0.7, 0.2, 0, TAU, 16), DINO_DK, { dx: 2, dy: 2, a: 0.85, amp: 0.8, sp: 5 }, 25.9 + k * 0.06, 0.06));

  // ================= S7 the volcano (28.4–31 s) =================
  CUE.volcano = 28.5;
  const crater = [[1700, 470], [1722, 452], [1750, 462], [1778, 450], [1800, 468]];
  BLOB(volc, '#b8683f', { dx: 8, dy: 6, a: 0.95, ang: 0.8, sp: 13 }, 28.5, 0.45);
  const lava = [[1708, 466], [1750, 470], [1795, 466], [1800, 520], [1790, 560], [1778, 520], [1768, 600], [1755, 525], [1738, 570], [1728, 510], [1712, 540]];
  PEN(lava.slice(3, 10), { layer: 'coral', w: 2.4, ta: 0.1, tb: 0.1, wob: 0.3 }, 29.0, 0.25);
  BLOB(lava, C.orange, { dx: 3, dy: 3, a: 0.95, amp: 1, ang: 1.4, sp: 6 }, 29.25, 0.2);
  BLOB(ell(1750, 462, 48, 12, 0, 0, TAU, 20), C.red, { dx: 2, dy: 2, a: 0.95, amp: 0.6, sp: 5 }, 29.45, 0.08);
  [[1745, 400, 26], [1772, 340, 32], [1752, 270, 38], [1800, 210, 30]].forEach(([x, y, r], k) => circleStroke(x, y, r, { layer: 'light', w: 2.0, wob: 0.6, turn: 1.0 }, 29.6 + k * 0.16, 0.14));
  PEN(crater, { w: 2.4, ta: 0.05, tb: 0.05, wob: 0.3 }, 30.3, 0.15);

  // ================= S8 under the ground; the footprint (31.8–36 s) =================
  [[GY + 40, 0.9], [GY + 150, 0.7], [GY + 270, 0.6]].forEach(([y, p], k) => {
    const L = []; for (let j = 0; j <= 14; j++) L.push([60 + j * 128, y + Math.sin(j * 1.1 + k) * 6]);
    PEN(L, { layer: 'light', w: 1.4, p, ta: 0.05, tb: 0.05, wob: 0.6 }, 31.8 + k * 0.15, 0.25); });
  BLOB([[-500, GY + 8], [2420, GY + 8], [2420, 1600], [-500, 1600]], '#f2c98a', { dx: 0, dy: 0, a: 0.6, amp: 3, ang: 0.2, sp: 40 }, 31.7, 0.5);
  [[120, 860], [1240, 840], [1480, 960], [700, 1000], [1820, 880]].forEach(([x, y], k) => circleStroke(x, y, 7 + k % 3 * 3, { layer: 'light', w: 1.4, wob: 0.3 }, 32.3 + k * 0.04, 0.04));
  const FX = 960, FY = 905, foot = ell(FX, FY, 88, 64, 0.02, 0, TAU, 50, 0.03);
  PEN(foot.slice(5).concat(foot.slice(1, 8)), { w: 2.8, ta: 0.04, tb: 0.06, wob: 0.5 }, 32.6, 0.55);
  const toes = [-2.55, -2.0, -1.15, -0.6].map(a => ell(FX + Math.cos(a) * 112, FY + Math.sin(a) * 84, 18, 14, a, 0, TAU, 18));
  toes.forEach((T, k) => PEN(T, { w: 2.3, ta: 0.05, tb: 0.05, wob: 0.2 }, 33.2 + k * 0.09, 0.08));
  BLOB(foot, '#c99063', { dx: 6, dy: 5, a: 0.85, ang: -0.5, sp: 10 }, 33.6, 0.25);
  toes.forEach((T, k) => BLOB(T, '#c99063', { dx: 3, dy: 3, a: 0.85, amp: 0.6, sp: 5 }, 33.86 + k * 0.03, 0.03));
  // a child sitting inside it (coral, tiny): the size of the print
  CUE.kid = 34.4;
  circleStroke(FX - 6, FY - 26, 13, { layer: 'coral', w: 2.6, wob: 0.1 }, 34.4, 0.12);
  PEN([[FX - 6, FY - 12], [FX - 4, FY + 16]], { layer: 'coral', w: 2.8 }, 34.56, 0.08);
  PEN([[FX - 4, FY + 16], [FX + 22, FY + 18], [FX + 26, FY + 38]], { layer: 'coral', w: 2.6, smooth: false }, 34.66, 0.1);
  PEN([[FX - 26, FY + 2], [FX - 6, FY - 2], [FX + 16, FY - 14]], { layer: 'coral', w: 2.6, smooth: false }, 34.8, 0.1);
  PEN(bez([FX - 12, FY - 24], [FX - 8, FY - 20], [FX - 2, FY - 20], [FX + 1, FY - 24], 6), { layer: 'coral', w: 1.8 }, 34.94, 0.05);

  // ================= S9 the bone in the earth (38.0–40 s) =================
  const bone = boneShape(440, 935, 210, 30, 21);
  PEN(bone, { w: 2.7, ta: 0.03, tb: 0.05, wob: 0.4 }, 38.3, 0.85);
  BLOB(bone, '#fffaf0', { dx: 5, dy: 4, a: 0.95, ang: -0.3, sp: 8 }, 39.2, 0.3);
  PEN([[350, 930], [530, 928]], { w: 1.6, p: 0.6, ta: 0.3, tb: 0.3 }, 39.55, 0.12);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], k) => PEN([[440 + sx * 150, 935 + sy * 40], [440 + sx * 172, 935 + sy * 54]], { layer: 'coral', w: 2.8, ta: 0.1, tb: 0.2 }, 39.85 + k * 0.05, 0.06));

  // ================= S10 the whole page, the title written last (42.6–46 s) =================
  const title = TXT('Dinosaur Days', 1250, 1030, 94, { f: 'CB', k: 0.8, jit: 0.5 }, 43.5, 1.2);
  const tc = title.T.chars, tw = (j0, j1) => [1250 + tc[j0].ox - 6, 1250 + tc[j1].ox + tc[j1].adv + 6];
  const [u0, u1] = tw(0, 7);
  BLOB([[u0, 984], [u1, 980], [u1 + 4, 1046], [u0 - 2, 1050]], C.mustard, { dx: 6, dy: 8, a: 0.85, amp: 2, ang: -0.2, sp: 9 }, 44.8, 0.3);
  PEN([[1250, 1064], [1500, 1060], [1250 + title.T.tot, 1066]], { layer: 'coral', w: 4.2, ta: 0.05, tb: 0.2, wob: 0.6 }, 45.15, 0.32);
  CUE.done = 45.5;

  // the pale sky (coloured with the land at 6 s; written here, once every shape in front of it exists)
  BLOB([[-500, -500], [2420, -500], [2420, GY - 4], [-500, GY - 4]], '#a9dcff', { dx: 0, dy: 0, a: 0.5, amp: 3, ang: -0.3, sp: 40,
    cuts: [cano, trunk, volc, ell(SX, SY, 50, 50, 0, 0, TAU, 30)] }, 6.0, 0.5);

  // ================= camera =================
  // k: d drift · g gesture (quick start, settles) · i push in (accelerating) · c cut · p punch
  CAM = [
    { t: 0.00, x: 500, y: 160, z: 2.0, r: -2.0, k: 'd' },
    { t: 3.35, x: 520, y: 165, z: 1.95, r: -1.8, k: 'd' },
    { t: 3.9, x: 960, y: 540, z: 1.04, r: 0.0, k: 'g' },             // pinch out: the empty land
    { t: 6.80, x: 962, y: 542, z: 1.06, r: 0.0, k: 'd' },
    { t: 7.40, x: 300, y: 650, z: 1.75, r: -1.2, k: 'g' },            // to the egg
    { t: 10.9, x: 296, y: 655, z: 1.82, r: -1.0, k: 'd' },
    { t: 11.25, x: 285, y: 665, z: 2.05, r: -1.0, k: 'p' },           // the crack: a punch in
    { t: 13.9, x: 290, y: 662, z: 2.0, r: -0.9, k: 'd' },
    { t: 14.5, x: 760, y: 560, z: 1.3, r: 0.8, k: 'g' },              // the dinosaur
    { t: 17.9, x: 765, y: 560, z: 1.32, r: 0.6, k: 'd' },
    { t: 18.6, x: 1040, y: 370, z: 1.5, r: 1.6, k: 'g' },             // up the neck
    { t: 22.9, x: 1046, y: 372, z: 1.53, r: 1.4, k: 'd' },
    { t: 23.65, x: 520, y: 590, z: 1.35, r: -1.2, k: 'g' },           // the tail, and the balance
    { t: 27.7, x: 526, y: 590, z: 1.38, r: -1.0, k: 'd' },
    { t: 28.45, x: 1600, y: 590, z: 1.5, r: 1.2, k: 'g' },            // the volcano
    { t: 31.3, x: 1605, y: 592, z: 1.52, r: 1.0, k: 'd' },
    { t: 32.05, x: 960, y: 860, z: 1.65, r: -0.6, k: 'g' },           // under the ground: the footprint
    { t: 37.0, x: 965, y: 862, z: 1.68, r: -0.5, k: 'd' },
    { t: 37.9, x: 470, y: 900, z: 1.7, r: 0.8, k: 'g' },              // the bone
    { t: 41.9, x: 476, y: 902, z: 1.73, r: 0.7, k: 'd' },
    { t: 42.7, x: 960, y: 560, z: 1.0, r: 0.0, k: 'g' }];             // pinch out: the whole page
  CAM = CAM.map(k => ({ ...k, t: TM(k.t) }));
  buildReview();
  // keep every view inside the drawable sheet (X0, Y0, DW, DH): the coloured sky must not show its edge
  CAM = CAM.map(k => { const a = Math.abs(k.r) * Math.PI / 180, c = Math.cos(a), s_ = Math.sin(a), hw = (960 * c + 540 * s_) / k.z + 6, hh = (540 * c + 960 * s_) / k.z + 6;
    return { ...k, x: clamp(k.x, X0 + hw, X0 + DW - hw), y: clamp(k.y, Y0 + hh, Y0 + DH - hh) }; });
  CAM.forEach((b, i) => { if (i && (b.k === 'g' || b.k === 'p' || b.k === 'i') && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: b.k === 'p' ? 'punch' : 'gesture', d: b.t - CAM[i - 1].t, pan: 0 }); });
  SFX.push({ t: CUE.crack, type: 'crack', d: 0.4, pan: -0.4 }, { t: CUE.volcano + 0.6, type: 'rumble', d: 1.6, pan: 0.5 });
}

// ================= the review: each key word written by its drawing, English then Vietnamese =================
const TAGS = {
  e02: { en: [372, 648], vi: [374, 700], cam: [360, 660, 1.6] },
  e03: { en: [520, 330], vi: [522, 380], cam: [700, 480, 1.25] },
  e04: { en: [925, 226], vi: [927, 276], cam: [1030, 320, 1.5] },
  e05: { en: [160, 318], vi: [162, 368], cam: [360, 470, 1.45] },
  e06: { en: [1458, 600], vi: [1460, 650], cam: [1500, 600, 1.45] },
  e07: { en: [1075, 880], vi: [1077, 930], cam: [1040, 880, 1.65] },
  e08: { en: [600, 930], vi: [602, 980], cam: [500, 920, 1.65] }};
function buildReview() {
  NOMAP = true;
  const RV = VOC.review, last = VOC.clips[VOC.clips.length - 1];
  RV.forEach((r, i) => {
    const g = TAGS[r.id], [cx, cy, cz] = g.cam, rot = [-1.2, 1.0, 0.8, -0.8, 1.1, -0.6, 0.9][i];
    CAM.push({ t: r.cam, x: CAM[CAM.length - 1].x, y: CAM[CAM.length - 1].y, z: CAM[CAM.length - 1].z, r: CAM[CAM.length - 1].r, k: 'd' });
    CAM.push({ t: r.cam + r.move, x: cx, y: cy, z: cz, r: rot, k: 'g' });
    CAM.push({ t: r.end - 0.02, x: cx + 4, y: cy + 2, z: cz * 1.02, r: rot * 0.9, k: 'd' });
    const ed = VOC.dur[r.id], vd = VOC.dur['m' + r.id.slice(1)];
    const e = TXT(r.en.toLowerCase(), g.en[0], g.en[1], 56, { f: 'CB', k: 0.82 }, r.en_t, Math.max(0.3, ed * 0.8));
    const UL = [g.en[0], g.en[0] + e.T.tot, g.en[1] + 12];
    TXT(r.vi, g.vi[0], g.vi[1], 44, { f: 'PH', k: 0.85, layer: 'coral' }, r.vi_t, Math.max(0.3, vd * 0.85));
    PEN([[UL[0], UL[2]], [(UL[0] + UL[1]) / 2, UL[2] - 3], [UL[1], UL[2] + 1]], { layer: 'coral', w: 3.6, ta: 0.05, tb: 0.2, wob: 0.5 }, r.en2_t, 0.3);
  });
  // "Giỏi lắm!": pinch out to the whole page
  CAM.push({ t: last.t - 0.1, x: CAM[CAM.length - 1].x, y: CAM[CAM.length - 1].y, z: CAM[CAM.length - 1].z, r: CAM[CAM.length - 1].r, k: 'd' });
  CAM.push({ t: last.t + 1.3, x: 960, y: 560, z: 1.0, r: 0.0, k: 'g' });
  CAM.push({ t: FULL, x: 960, y: 560, z: 1.0, r: 0.0, k: 'd' });
  NOMAP = false;
}
