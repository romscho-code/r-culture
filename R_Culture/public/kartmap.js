// Course de karts — circuit et physique (partagés par le serveur et le navigateur)
(function (racine, fabrique) { if (typeof module === "object" && module.exports) module.exports = fabrique(); else racine.KARTMAP = fabrique(); })(this, function () {
  const N = 160, DEMI = 85, TOURS = 3;
  const pts = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2; return [900 * Math.cos(a) + 30 * Math.cos(3 * a), 500 * Math.sin(a) + 50 * Math.sin(2 * a)]; });
  const cum = [0]; for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; cum.push(cum[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
  const LONG = cum[N];
  const dirAt = s => { const i = idxDe(s), p = pts[i], q = pts[(i + 1) % N]; return Math.atan2(q[1] - p[1], q[0] - p[0]); };
  function idxDe(s) { s = ((s % LONG) + LONG) % LONG; let lo = 0, hi = N; while (lo < hi - 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; } return lo; }
  const posAt = (s, lateral = 0) => { s = ((s % LONG) + LONG) % LONG; const i = idxDe(s), p = pts[i], q = pts[(i + 1) % N], t = (s - cum[i]) / (cum[i + 1] - cum[i]);
    const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, a = Math.atan2(q[1] - p[1], q[0] - p[0]); return [x - Math.sin(a) * lateral, y + Math.cos(a) * lateral, a]; };
  // point le plus proche de la piste : distance à l'axe et abscisse curviligne s
  function proche(x, y) {
    let meilleur = 1e9, s = 0;
    for (let i = 0; i < N; i++) {
      const p = pts[i], q = pts[(i + 1) % N], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy;
      let t = ((x - p[0]) * dx + (y - p[1]) * dy) / l2; t = Math.max(0, Math.min(1, t));
      const d = Math.hypot(x - (p[0] + dx * t), y - (p[1] + dy * t));
      if (d < meilleur) { meilleur = d; s = cum[i] + t * Math.sqrt(l2); }
    }
    return { d: meilleur, s };
  }
  // un pas de physique pour une voiture c = { x, y, ang, v, stun }
  function pas(c, e, dt) {
    const pr = proche(c.x, c.y), surPiste = pr.d < DEMI;
    if (c.stun > 0) { c.stun = Math.max(0, c.stun - dt); c.v = Math.max(0, c.v - 700 * dt); c.ang += 9 * dt; }
    else {
      if (e.u) c.v += (c.v < 0 ? 700 : 390) * dt;
      else if (e.d) c.v -= (c.v > 0 ? 560 : 260) * dt;
      else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 170 * dt);
      const vmax = surPiste ? 345 : 135;
      if (c.v > vmax) c.v = Math.max(vmax, c.v - 650 * dt);
      if (c.v < -110) c.v = -110;
      const dir = (e.r ? 1 : 0) - (e.l ? 1 : 0);
      c.ang += dir * 2.5 * dt * Math.min(1, Math.abs(c.v) / 160) * (c.v < 0 ? -1 : 1);
    }
    c.x += Math.cos(c.ang) * c.v * dt; c.y += Math.sin(c.ang) * c.v * dt;
    const p2 = proche(c.x, c.y);                                  // mur invisible loin de la piste
    if (p2.d > 230) { const [ax, ay] = posAt(p2.s); const k = 230 / p2.d; c.x = ax + (c.x - ax) * k; c.y = ay + (c.y - ay) * k; c.v *= 0.6; }
    return p2;
  }
  return { N, DEMI, TOURS, pts, LONG, posAt, dirAt, proche, pas };
});
