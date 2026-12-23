/**
 * Sales funnel: five tapered rings stacked into a funnel, with beads for leads
 * on each mouth, fewer at every step down. The stage under the pointer parts
 * from the ones around it so its beads show. The slider is how far it opens.
 */
const { Cam, facing, fit, hull, poly, proj, ringAt, rrect, tdone, tset, tval, tween, disposer, mk, place, pointer, register } = HL;

const R = [62, 50, 39, 29, 20, 14], H = 16, G = 5, N = 5, MAX = 34, LEADS = [13, 8, 5, 3, 1];
const base = (i) => (N - 1 - i) * (H + G);
const round = (r) => rrect(-r, -r, r, r, r, 14);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let open = value, act = -1;
  const C = Cam(45, 0.5, 1.45);
  const top = base(0) + H + MAX;
  fit(C, [[-R[0], R[0], 0], [R[0], -R[0], 0], [R[0], R[0], 0], [-R[0], -R[0], top], [-R[0], R[0], top], [R[0], -R[0], top]], 200, 166);
  const P = proj(C);
  facing(C);
  const g = mk("g", {}, svg);

  // lowest stage first, so each nearer one paints over it
  const parts = [];
  for (let i = N - 1; i >= 0; i--) {
    const grp = mk("g", {}, g);
    const sil = mk("path", { class: "sil" }, grp), mouth = mk("path", { class: "lo" }, grp);
    const dots = [];
    for (let k = 0; k < LEADS[i]; k++) {
      // a sunflower spread, so any count sits evenly in the mouth
      const rr = R[i] * 0.66 * Math.sqrt((k + 0.5) / LEADS[i]), a = k * 2.39996;
      const el = mk("circle", { r: 2, class: "dot m" }, grp);
      dots.push({ el, x: rr * Math.cos(a), y: rr * Math.sin(a) });
    }
    parts[i] = { sil, mouth, dots, z: tween(0), foot: round(R[i + 1]), head: round(R[i]), lip: round(R[i] - 3) };
  }

  function draw(i, lift) {
    const p = parts[i], z0 = base(i) + lift, z1 = z0 + H;
    p.sil.setAttribute("d", poly(hull(ringAt(P, p.foot, z0).concat(ringAt(P, p.head, z1)))));
    p.mouth.setAttribute("d", poly(ringAt(P, p.lip, z1)));
    p.dots.forEach((d) => place(d.el, P(d.x, d.y, z1)));
  }

  const paint = (a) => parts.forEach((p, i) => p.sil.classList.toggle("hi", i === (a < 0 ? 0 : a)));
  paint(-1);

  const B = register(stage, (_dt, now) => {
    let moving = false;
    parts.forEach((p, i) => { draw(i, tval(p.z, now)); if (!tdone(p.z, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // hit bands sit on the RESTING stages, which never move
  const mid = parts.map((_, i) => P(0, 0, base(i) + H / 2)[1]);
  const step = mid[1] - mid[0], wide = P(R[0], -R[0], 0)[0] - P(0, 0, 0)[0];
  function hit([x, y]) {
    if (Math.abs(x - 200) > wide + 8 || y < mid[0] - step * 1.5 || y > mid[N - 1] + step) return -1;
    return mid.reduce((best, m, i) => (Math.abs(y - m) < Math.abs(y - mid[best]) ? i : best), 0);
  }

  const target = (i, a) => (a < 0 ? 0 : i < a ? open : i === a ? open / 2 : 0);
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    parts.forEach((p, i) => tset(p.z, target(i, a), now, Math.abs(i - from) * 40));
    paint(a);
    read.textContent = a < 0 ? "rest" : "stage " + (a + 1);
    B.wake();
  }

  bag.add(pointer(stage, { move: (pt) => setActive(hit(pt)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => {
      open = v;
      const now = performance.now();
      parts.forEach((p, i) => tset(p.z, target(i, act), now, 0));
      B.wake();
    },
    destroy: bag.dispose,
  };
}

hairline({
  name: "sales-funnel",
  means: "A funnel in five stages: the one under the pointer parts from the rest and shows how many leads it holds.",
  rules: [1, 2, 5, 9],
  range: [14, 24, 34],
  tour: [[200, 105], [200, 165], [200, 230], null],
  mount,
});
