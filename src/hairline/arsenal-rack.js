/**
 * Rack: the ARSENAL sandbox engine as a chassis holding six module sleds
 * (data, records, sail, process, ai, api). The sled under the pointer slides up out of
 * the chassis; its neighbours rise a little, staggered outwards from it on the
 * 700ms lift curve. Each sled's number is a dot code on its top, beside its
 * ejector handle. At rest the sail sled sits half out, where the last build
 * stopped. The slider is the stagger, in ms.
 *
 * The pattern: discrete items (Riffle). Tweens, a stagger by distance, identity
 * carried by dots, and a hit test on one fixed plane over the resting tops, so a
 * sled moving out from under the pointer cannot flip the choice.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, proj, prism, put, ringAt, rings, rrect, run,
  solid, tdone, tset, tval, tween, unproj, disposer, mk, place, pointer, reflect, register,
} = HL;

const N = 6, W = 86, T = 6, H = 44, G = 15, Z0 = 2;
const X0 = -7, X1 = W + 7, Y0 = -7, Y1 = (N - 1) * G + T + 7, WH = 16, WR = 6, WT = 2.4;
const REST = [0, 5, 16, 0, 3, 0], CUE = 2, LIFT = 30, NEAR = 9;
const NAMES = ["data", "records", "sail", "process", "ai", "api"];

/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The chassis, which never moves: `far` is painted before the sleds, `near` after them. */
function chassis(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH)), oT = LR(ringAt(P, run(outer, front), WH)), oB = LR(ringAt(P, run(outer, front), 0));
  const hx = (X0 + X1) / 2, onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    // a vent slot set into the front panel
    [poly(onFront(rrect(hx - 14, 5.5, hx + 14, 10.5, 2.5, 5))), "nf"],
    [poly(onFront(rrect(hx - 12, 7, hx + 12, 9, 1, 5))), "nf lo"],
  ];
  return { far, near };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  // Fitted with a sled fully raised, so nothing leaves the frame in any pose.
  const C = Cam(45, 0.5, 1.86);
  fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [0, 0, H + LIFT + 3], [W, 0, H + LIFT + 3]], 200, 166);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const paths = chassis(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  const sleds = [];
  for (let i = 0; i < N; i++) {
    const yb = i * G;
    const grp = mk("g", {}, g);
    const body = solid(grp), handle = solid(grp);
    const dots = [];
    for (let k = 0; k <= i; k++) dots.push(mk("circle", { r: 1.05, class: "dot m" }, grp));
    sleds.push({
      yb, body, handle, dots, last: null,
      foot: rings(0, yb, W, yb + T, 1.6, 1),
      grip: rings(W - 17, yb + 1.2, W - 5, yb + T - 1.2, 1, 0.6),
      z: tween(REST[i]),
    });
  }

  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

  function draw(s, lift) {
    if (s.last === lift) return;
    s.last = lift;
    const z1 = H + lift;
    put(s.body, prism(P, front, s.foot[0], s.foot[1], Z0 + lift, z1));
    put(s.handle, prism(P, front, s.grip[0], s.grip[1], z1, z1 + 3));
    s.dots.forEach((el, k) => place(el, P(7 + k * 4.2, s.yb + T / 2, z1)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const s of sleds) { draw(s, tval(s.z, now)); if (!tdone(s.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  /** The sled under a screen point, read on one fixed plane just over the resting tops: never the pose on screen. */
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, H + 6);
    if (x < X0 - 4 || x > X1 + 4 || y < Y0 - 8 || y > Y1 + 8) return -1;
    return clamp(Math.round((y - T / 2) / G), 0, N - 1);
  }

  let act = null;
  const mark = (a) => {
    const lit = a < 0 ? CUE : a;
    sleds.forEach((s, i) => {
      s.body.sil.classList.toggle("hi", i === lit);
      s.dots.forEach((el) => el.classList.toggle("m", i !== lit));
    });
  };
  /** Raises sled a (-1 sets them all back to rest), staggered out from the sled touched or let go. */
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act == null ? CUE : act;
    act = a;
    sleds.forEach((s, i) => {
      const lift = a < 0 ? REST[i] : i === a ? LIFT : clamp(NEAR - Math.abs(i - a) * 4, 0, NEAR);
      tset(s.z, lift, now, Math.abs(i - from) * stag);
    });
    mark(a);
    read.textContent = a < 0 ? "rest" : String(a + 1).padStart(2, "0") + " " + NAMES[a];
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "rack",
  means: "Six module sleds in a sandbox chassis: the one under the pointer slides out, and its neighbours rise in turn.",
  rules: [1, 2, 5, 8],
  range: [0, 45, 90],
  tour: [[150, 190], [205, 150], [250, 110], null],
  mount,
});
