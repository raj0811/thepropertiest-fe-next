const { Cam, clamp, facing, fit, hull, open, poly, proj, prism, put, rad, rings, seg, solid, spring, stepS, disposer, mk, place, pointer, register } = HL;

// A doorway: an arched door in a slab of wall, standing ajar. It swings wider as the pointer comes near.
const W = 44, H = 62, D = 12, WALL = [-52, 52, 112], TH = 3, REST = 16;

/** The arched outline of the opening, as [u, z] with u running 0..W from the hinge. */
function arch(w, inset) {
  const r = w / 2 - inset, pts = [[inset, inset ? inset : 0]];
  for (let k = 0; k <= 18; k++) {
    const a = Math.PI - (Math.PI * k) / 18;
    pts.push([w / 2 + r * Math.cos(a), H + r * Math.sin(a)]);
  }
  pts.push([w - inset, inset ? inset : 0]);
  return pts;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let max = value;
  const C = Cam(45, 0.5, 1.75);
  fit(C, [[WALL[0], -D, 0], [WALL[1], -D, 0], [WALL[0], 0, WALL[2]], [WALL[1], -D, WALL[2]], [-W / 2, W + 4, 0], [W / 2, W + 4, 0]], 200, 166);
  const P = proj(C);
  const g = mk("g", {}, svg);
  const face = (y) => (p) => P(p[0] - W / 2, y, p[1]);

  // the wall slab, its front face, and the step
  const box = (y) => [[WALL[0], 0], [WALL[0], WALL[2]], [WALL[1], WALL[2]], [WALL[1], 0]].map((p) => P(p[0], y, p[1]));
  mk("path", { d: poly(hull(box(0).concat(box(-D)))), class: "sil" }, g);
  mk("path", { d: poly(box(0)), class: "lo" }, g);
  const opening = poly(arch(W, 0).map(face(0)));
  mk("path", { d: opening }, g);
  // Inside the opening: the far edge of the wall's thickness. Seen from here, a point D deeper sits
  // D to the right and 0.816 D higher on the front face, so keep only what still falls in the opening.
  const inside = ([u, z]) => u > 0 && u < W && (z <= H || Math.hypot(u - W / 2, z - H) < W / 2);
  const deep = arch(W, 0).map(([u, z]) => [u + D, z + 0.816 * D]);
  const dense = deep.flatMap((p, i) => {
    const q = deep[(i + 1) % deep.length];
    return Array.from({ length: 24 }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / 24, p[1] + ((q[1] - p[1]) * k) / 24]);
  });
  const reveal = dense.slice(0, dense.length - 24).filter(inside);
  mk("path", { d: open(reveal.map(face(0))), class: "nf" }, g);
  mk("path", { d: seg(P(-W / 2, 0, 0), P(-W / 2, -D, 0)) + seg(face(0)([D, 0.816 * D]), face(0)([W, 0.816 * D])), class: "nf lo" }, g);
  mk("path", { d: opening, class: "nf sil" }, g);

  const step = rings(-W / 2 - 8, 1, W / 2 + 8, 17, 4, 1.5);
  put(solid(g), prism(P, facing(C), step[0], step[1], -5, 0));

  // the door, hinged on the left jamb
  const door = mk("g", {}, g);
  const back = mk("path", { class: "sil" }, door), front = mk("path", { class: "hi" }, door);
  const panel = mk("path", { class: "nf lo" }, door), knob = mk("circle", { r: 2.4, class: "dot m" }, door);

  function draw(deg) {
    const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
    const at = (t) => (p) => P(-W / 2 + p[0] * c + t * s, p[0] * s - t * c, p[1]);
    back.setAttribute("d", poly(arch(W, 0).map(at(TH))));
    front.setAttribute("d", poly(arch(W, 0).map(at(0))));
    panel.setAttribute("d", poly(arch(W, 6).map(at(0))));
    place(knob, at(0)([W - 9, 40]));
  }

  const ajar = spring(REST);
  let shown = null;
  const B = register(stage, (dt) => {
    const moving = stepS(ajar, dt);
    if (ajar.x !== shown) draw((shown = ajar.x));
    return moving;
  });
  bag.add(B.unregister);

  // measured from the middle of the doorway, which never moves
  const mid = P(0, 0, H / 2 + 8);
  let near = 0;
  function aim(k) {
    near = k;
    ajar.t = REST + (max - REST) * k;
    read.textContent = k > 0.02 ? `open ${Math.round(ajar.t)}°` : "rest";
    B.wake();
  }
  bag.add(pointer(stage, {
    move: ([x, y]) => aim(clamp(1 - (Math.hypot(x - mid[0], y - mid[1]) - 30) / 140, 0, 1)),
    leave: () => aim(0),
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { max = v; aim(near); }, destroy: bag.dispose };
}

hairline({
  name: "doorway",
  means: "A door standing ajar: it swings wider as the pointer comes near.",
  rules: [1, 4, 5, 8],
  range: [50, 80, 105],
  tour: [[110, 110], [200, 170], [300, 220], null],
  mount,
});
