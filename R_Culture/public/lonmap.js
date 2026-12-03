// League of Noobs — cartes (partagées par le serveur et le navigateur)
(function (racine, fabrique) { if (typeof module === "object" && module.exports) module.exports = fabrique(); else racine.LONMAP = fabrique(); })(this, function () {
  const R = 520;                                   // rayon moyen de l'arène
  const P = (r, deg) => { const a = deg * Math.PI / 180; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)]; };
  const anneau = (r, depart, pas, n, rayonObjet) => Array.from({ length: n }, (_, i) => { const [x, y] = P(r, depart + i * pas); return [x, y, rayonObjet]; });
  const liste = [
    { nom: "La clairière", amp: 0, k: 3, phi: 0,
      rocks: [[0, 0, 46], ...anneau(190, 45, 90, 4, 32)],
      bushes: [...anneau(335, 30, 60, 6, 62), ...anneau(110, 0, 120, 3, 40)],
      plants: anneau(250, 0, 90, 4, 18),
      portals: [P(430, 90), P(430, 270)] },
    { nom: "Les ruines", amp: 0.07, k: 4, phi: 0.6,
      rocks: [...anneau(260, 22.5, 45, 8, 30), ...anneau(110, 0, 90, 4, 38)],
      bushes: anneau(370, 45, 90, 4, 72),
      plants: anneau(185, 45, 90, 4, 18),
      portals: [P(440, 0), P(440, 180)] },
    { nom: "Le marais", amp: 0.1, k: 5, phi: 0.5,
      rocks: anneau(215, 36, 72, 5, 36),
      bushes: [...anneau(335, 18, 36, 10, 48), ...anneau(125, 0, 72, 5, 36)],
      plants: anneau(285, 60, 90, 4, 18),
      portals: [P(425, 45), P(425, 225)] }
  ];
  const limite = (m, a) => R * (1 + m.amp * Math.sin(m.k * a + m.phi));
  return { R, liste, limite, RMAX: R * 1.1, VITESSE: 290, RJ: 16 };
});
