// Sculpte le pilote du poteau 3D (accueil) et sa gyroroue, en formes fondues entre elles.
// Écrit public/3d/pilote-v1.bin : node scripts/sculpte-pilote.mjs
// Le fichier est mis en cache longtemps : après une retouche, passer à -v2 ici et dans pilote.ts.
// Axes : x avant, y haut, z droite, en mètres.
import fs from "node:fs";
const { min, max, abs, hypot, sqrt } = Math,
  cl = (x, a, b) => min(b, max(a, x));
const sm = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - (h * h * k) / 4;
};
const sM = (a, b, k) => -sm(-a, -b, k);
const U = (k, ...d) => d.reduce((a, b) => sm(a, b, k));
// capsule effilée ; ez aplatit/élargit en z
const cap = (p, a, b, r1, r2) => {
  const B = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    P = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = cl(
    (P[0] * B[0] + P[1] * B[1] + P[2] * B[2]) / (B[0] ** 2 + B[1] ** 2 + B[2] ** 2),
    0,
    1,
  );
  return hypot(P[0] - B[0] * t, P[1] - B[1] * t, P[2] - B[2] * t) - (r1 + (r2 - r1) * t);
};
const ell = (p, c, r) => {
  const q = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]],
    k = hypot(...q),
    g = hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]);
  return g < 1e-9 ? -min(...r) : (k * (k - 1)) / g;
};
const box = (p, c, h, r, rot = 0) => {
  let x = p[0] - c[0],
    y = p[1] - c[1];
  const z = p[2] - c[2],
    C = Math.cos(rot),
    S = Math.sin(rot);
  [x, y] = [x * C + y * S, -x * S + y * C];
  const q = [abs(x) - h[0] + r, abs(y) - h[1] + r, abs(z) - h[2] + r];
  return hypot(max(q[0], 0), max(q[1], 0), max(q[2], 0)) + min(max(...q), 0) - r;
};
const J = {
  ch: [-0.03, 0.25, 0.145],
  ge: [0.115, 0.57, 0.175],
  ha: [-0.05, 0.95, 0.085],
  ep: [0.0, 1.415, 0.185],
  co: [-0.085, 1.165, 0.3],
  ma: [0.1, 1.01, 0.315],
};
const S = (p) => [p[0], p[1], abs(p[2])];
const pantalon = (p) => {
  const q = S(p);
  return U(
    0.07,
    cap(q, J.ha, J.ge, 0.108, 0.078),
    cap(q, J.ge, J.ch, 0.08, 0.066),
    ell(p, [-0.05, 0.97, 0], [0.125, 0.12, 0.165]),
  );
};
const torse = (p) => {
  const q = [p[0], p[1], p[2] * 0.74];
  return U(
    0.08,
    cap(q, [-0.035, 1.06, 0], [0.0, 1.36, 0], 0.128, 0.142),
    ell(p, [0.0, 1.4, 0], [0.115, 0.1, 0.205]),
  );
};
const manche = (p) => {
  const q = S(p);
  return U(0.045, cap(q, J.ep, J.co, 0.082, 0.064), cap(q, J.co, J.ma, 0.064, 0.05));
};
const P = {
  veste: {
    c: 0,
    f: (p) =>
      U(
        0.05,
        torse(p),
        manche(p),
        cap(p, [0.015, 1.46, 0], [0.03, 1.545, 0], 0.085, 0.075),
        max(ell([p[0], p[1], p[2] * 0.8], [-0.035, 1.0, 0], [0.15, 0.07, 0.142]), -1),
      ),
    w: "haut",
  },
  pantalon: { c: 1, f: pantalon, w: "jambe" },
  gants: {
    c: 1,
    f: (p) => {
      const q = S(p);
      return U(
        0.03,
        ell(q, [0.135, 0.995, 0.317], [0.058, 0.043, 0.034]),
        cap(q, [0.1, 1.01, 0.3], [0.15, 1.02, 0.275], 0.021, 0.017),
        cap(q, [0.06, 1.045, 0.313], [0.105, 1.01, 0.315], 0.056, 0.05),
      );
    },
    w: "main",
  },
  chaussures: {
    c: 2,
    f: (p) => {
      const q = S(p);
      return U(
        0.05,
        box(q, [0.045, 0.205, 0.15], [0.155, 0.042, 0.052], 0.04),
        ell(q, [-0.045, 0.245, 0.148], [0.075, 0.065, 0.055]),
      );
    },
    w: "pied",
  },
  semelles: {
    c: 3,
    f: (p) => {
      const q = S(p);
      return box(q, [0.045, 0.168, 0.15], [0.166, 0.018, 0.06], 0.017);
    },
    w: "pied",
  },
  sac: {
    c: 3,
    f: (p) =>
      U(
        0.03,
        box(p, [-0.195, 1.27, 0], [0.068, 0.165, 0.125], 0.055, -0.06),
        box(p, [-0.255, 1.2, 0], [0.035, 0.075, 0.09], 0.03, -0.06),
      ),
    w: "dos",
  },
  bretelles: {
    c: 3,
    f: (p) => {
      const q = S(p);
      return max(abs(torse(p) - 0.008) - 0.009, abs(q[2] - 0.105) - 0.02, 1.14 - p[1]);
    },
    w: "dos",
  },
  bande: { c: 4, f: (p) => max(abs(torse(p) - 0.004) - 0.008, abs(p[1] - 1.19) - 0.022), w: "dos" },
  casque: {
    c: 5,
    f: (p) => {
      const o = U(
        0.05,
        ell(p, [0.045, 1.7, 0], [0.162, 0.158, 0.138]),
        ell(p, [0.12, 1.625, 0], [0.115, 0.078, 0.098]),
      );
      return sM(o, -ell(p, [0.215, 1.705, 0], [0.125, 0.062, 0.15]), 0.012);
    },
    w: "tete",
  },
  visiere: {
    c: 6,
    f: (p) =>
      max(
        ell(p, [0.045, 1.7, 0], [0.156, 0.15, 0.132]),
        ell(p, [0.215, 1.705, 0], [0.16, 0.078, 0.17]),
      ),
    w: "tete",
  },
  coque: {
    c: 7,
    f: (p) => {
      const a = box(p, [0, 0.4, 0], [0.165, 0.215, 0.068], 0.06),
        b = hypot(max(hypot(p[0], p[1] - 0.24) - 0.2, 0), max(abs(p[2]) - 0.045, 0)) - 0.022;
      return sM(U(0.05, a, b), -max(hypot(p[0], p[1] - 0.24) - 0.262, abs(p[2]) - 0.045), 0.01);
    },
    w: "roue",
  },
  anneau: {
    c: 5,
    f: (p) => hypot(hypot(p[0], p[1] - 0.24) - 0.135, abs(p[2]) - 0.068) - 0.011,
    w: "roue",
  },
  pedales: {
    c: 3,
    f: (p) => box(S(p), [0.03, 0.138, 0.142], [0.135, 0.012, 0.062], 0.011),
    w: "roue",
  },
  poignee: {
    c: 3,
    f: (p) => {
      const x = abs(p[0] + 0.03);
      return U(
        0.02,
        cap([x, p[1], p[2]], [0.07, 0.58, 0], [0.07, 0.66, 0], 0.014, 0.014),
        cap([x, p[1], p[2]], [0, 0.665, 0], [0.07, 0.665, 0], 0.015, 0.015),
      );
    },
    w: "roue",
  },
  pneu: {
    c: 8,
    f: (p) => {
      const r = hypot(p[0], p[1] - 0.24);
      return U(0.02, hypot(r - 0.19, p[2]) - 0.048);
    },
    w: "roue",
  },
  phare: { c: 9, f: (p) => ell(p, [0.163, 0.5, 0], [0.018, 0.03, 0.043]), w: "roue" },
  feu: { c: 10, f: (p) => ell(p, [-0.163, 0.52, 0], [0.016, 0.018, 0.045]), w: "roue" },
};
// os : 0 socle, 1 genoux, 2 bassin, 3 buste, 4 tête, 5/6 bras droit, 7/8 bras gauche
const li = (x, a, b) => cl((x - a) / (b - a), 0, 1),
  lisse = (t) => t * t * (3 - 2 * t);
const poids = {
  roue: () => [0, 0, 0],
  pied: () => [0, 0, 0],
  dos: () => [3, 3, 0],
  tete: () => [4, 4, 0],
  jambe: (p) => (p[1] < 0.57 ? [0, 1, li(p[1], 0.25, 0.57)] : [1, 2, li(p[1], 0.57, 0.9)]),
  main: (p) => (p[2] > 0 ? [6, 6, 0] : [8, 8, 0]),
  haut: (p) => {
    const q = S(p),
      b = p[2] > 0 ? 5 : 7;
    const dT = torse(p),
      dH = cap(q, J.ep, J.co, 0.082, 0.064),
      dA = cap(q, J.co, J.ma, 0.064, 0.05);
    if (min(dH, dA) < dT - 0.004 && q[2] > 0.17) {
      if (dA < dH + 0.02 || q[1] < 1.2) {
        return [b, b + 1, lisse(li(dH - dA, -0.035, 0.035))];
      }
      return [3, b, lisse(li(q[2] - (q[1] - 1.4) * 0.5, 0.17, 0.235))];
    }
    if (p[1] > 1.5) return [3, 4, li(p[1], 1.5, 1.6) * 0.6];
    return [2, 3, lisse(li(p[1], 0.98, 1.2))];
  },
};
function maille(f, h) {
  // boîte englobante grossière
  let lo = [9, 9, 9],
    hi = [-9, -9, -9];
  const g = 0.03;
  for (let x = -0.4; x < 0.4; x += g)
    for (let y = -0.02; y < 1.95; y += g)
      for (let z = -0.45; z < 0.45; z += g)
        if (f([x, y, z]) < g) {
          [x, y, z].forEach((v, i) => {
            lo[i] = min(lo[i], v);
            hi[i] = max(hi[i], v);
          });
        }
  lo = lo.map((v) => v - g - h * 2);
  hi = hi.map((v) => v + g + h * 2);
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / h) + 1),
    I = (i, j, k) => i + n[0] * (j + n[1] * k),
    G = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++)
    for (let j = 0; j < n[1]; j++)
      for (let i = 0; i < n[0]; i++)
        G[I(i, j, k)] = f([lo[0] + i * h, lo[1] + j * h, lo[2] + k * h]);
  const V = [],
    N = [],
    T = [],
    id = new Int32Array(G.length).fill(-1),
    C = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, (c >> 2) & 1]);
  const E = [];
  for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  const grad = (p) => {
    const e = 0.002,
      r = [0, 1, 2].map((i) => {
        const a = [...p],
          b = [...p];
        a[i] += e;
        b[i] -= e;
        return f(a) - f(b);
      }),
      l = hypot(...r) || 1;
    return r.map((v) => v / l);
  };
  for (let k = 0; k < n[2] - 1; k++)
    for (let j = 0; j < n[1] - 1; j++)
      for (let i = 0; i < n[0] - 1; i++) {
        const v = C.map((c) => G[I(i + c[0], j + c[1], k + c[2])]);
        let s = [0, 0, 0],
          m = 0;
        for (const [a, b] of E)
          if (v[a] < 0 !== v[b] < 0) {
            const t = v[a] / (v[a] - v[b]);
            for (let d = 0; d < 3; d++) s[d] += C[a][d] + (C[b][d] - C[a][d]) * t;
            m++;
          }
        if (!m) continue;
        let p = [
          lo[0] + (i + s[0] / m) * h,
          lo[1] + (j + s[1] / m) * h,
          lo[2] + (k + s[2] / m) * h,
        ];
        for (let q = 0; q < 3; q++) {
          const g = grad(p),
            d = cl(f(p), -h / 2, h / 2);
          p = p.map((x, a) => x - g[a] * d * 0.8);
        }
        id[I(i, j, k)] = V.length;
        V.push(p);
        N.push(grad(p));
      }
  const quad = (a, b, c, d, s) => {
    if (min(a, b, c, d) < 0) return;
    s ? T.push(a, b, c, a, c, d) : T.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < n[2] - 1; k++)
    for (let j = 1; j < n[1] - 1; j++)
      for (let i = 1; i < n[0] - 1; i++) {
        const o = G[I(i, j, k)] < 0;
        if (o !== G[I(i + 1, j, k)] < 0)
          quad(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], o);
        if (o !== G[I(i, j + 1, k)] < 0)
          quad(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], o);
        if (o !== G[I(i, j, k + 1)] < 0)
          quad(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], o);
      }
  return { V, N, T };
}
const fin = {
  bretelles: 0.011,
  bande: 0.01,
  anneau: 0.01,
  pedales: 0.011,
  poignee: 0.01,
  phare: 0.009,
  feu: 0.008,
  semelles: 0.014,
  gants: 0.013,
  casque: 0.013,
  visiere: 0.014,
  coque: 0.015,
  pneu: 0.016,
};

// Fichier : longueur de l'en-tête (uint32), en-tête JSON, puis pour chaque pièce les points (int16,
// dixièmes de millimètre), les triangles (uint16), les normales (int8) et les os (2 numéros, 1 poids).
const morceaux = [],
  entete = [];
for (const [nom, q] of Object.entries(P)) {
  const m = maille(q.f, (fin[nom] || 0.02) * 1.5);
  if (!m.V.length || m.V.length > 65535) throw new Error(`${nom} : ${m.V.length} points`);
  const os = m.V.map(poids[q.w]);
  entete.push({ nom, matiere: q.c, points: m.V.length, indices: m.T.length });
  morceaux.push(
    Int16Array.from(m.V.flat(), (v) => Math.round(v * 10000)),
    Uint16Array.from(m.T),
    Int8Array.from(m.N.flat(), (v) => Math.round(v * 127)),
    Uint8Array.from(os.flatMap(([a, b, w]) => [a, b, Math.round(w * 255)])),
  );
}
const octets = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
const json = Buffer.from(JSON.stringify(entete));
const taille = Buffer.alloc(4);
taille.writeUInt32LE(json.length);
fs.writeFileSync("public/3d/pilote-v1.bin", Buffer.concat([taille, json, ...morceaux.map(octets)]));
console.log(
  entete.reduce((n, e) => n + e.points, 0),
  "points",
);
