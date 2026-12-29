import * as THREE from "three";

/** Le pilote en gyroroue : des pièces sculptées (scripts/sculpte-pilote.mjs) portées par neuf os. */
const FICHIER = "/3d/pilote-v1.bin";

type Piece = { nom: string; matiere: number; points: number; indices: number };

type Vec3 = [number, number, number];
/** Socle, genoux, bassin, buste, tête, épaule et coude droits, épaule et coude gauches (mètres). */
const REPERES: Vec3[] = [
  [0, 0, 0],
  [0.115, 0.57, 0],
  [-0.04, 0.95, 0],
  [-0.03, 1.1, 0],
  [0.03, 1.55, 0],
  [0, 1.415, 0.185],
  [-0.085, 1.165, 0.3],
  [0, 1.415, -0.185],
  [-0.085, 1.165, -0.3],
];
const PARENTS = [-1, 0, 0, 2, 3, 3, 5, 3, 7];

function matieres() {
  const m = (color: string, roughness: number, plus: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, ...plus });
  return [
    m("#0b4ea2", 0.62, {
      sheen: 0.5,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color("#8fb8ee"),
    }), // veste
    m("#222f3d", 0.8), // pantalon, gants
    m("#f4f6f7", 0.5), // chaussures
    m("#2b3641", 0.65), // sac, semelles, pédales
    m("#e9eff2", 0.3, { metalness: 0.3 }), // bande réfléchissante
    m("#ffc72c", 0.3, { clearcoat: 0.8, clearcoatRoughness: 0.1 }), // casque, anneau
    m("#0c131a", 0.08, { clearcoat: 1, clearcoatRoughness: 0.03 }), // visière
    m("#1b2631", 0.38, { clearcoat: 0.5, clearcoatRoughness: 0.2 }), // coque
    m("#11181f", 0.9), // pneu
    m("#ffffff", 0.3, { emissive: "#fff3cf", emissiveIntensity: 1.2 }), // phare
    m("#e23b2e", 0.3, { emissive: "#d3170b", emissiveIntensity: 0.8 }), // feu arrière
  ];
}

/** Écart le plus court entre deux angles. */
export const ecartAngle = (de: number, vers: number) =>
  Math.atan2(Math.sin(vers - de), Math.cos(vers - de));

export function ressort(x: number, v: number, but: number, k: number, c: number, dt: number) {
  const v2 = v + (k * (but - x) - c * v) * dt;
  return [x + v2 * dt, v2] as const;
}

export type Pilote = Awaited<ReturnType<typeof chargerPilote>>;

export async function chargerPilote(rayon: number, angles: number[]) {
  const reponse = await fetch(FICHIER);
  if (!reponse.ok) throw new Error(`Pilote 3D : ${reponse.status}`);
  const brut = await reponse.arrayBuffer();
  const finEntete = 4 + new DataView(brut).getUint32(0, true);
  const pieces: Piece[] = JSON.parse(new TextDecoder().decode(brut.slice(4, finEntete)));

  const groupe = new THREE.Group();
  const incline = new THREE.Group();
  const repos = REPERES.map((r, i) => {
    const parent = REPERES[PARENTS[i] ?? -1] ?? [0, 0, 0];
    return new THREE.Vector3(...r).sub(new THREE.Vector3(...parent));
  });
  const os = repos.map((p) => {
    const o = new THREE.Bone();
    o.position.copy(p);
    return o;
  });
  const [socle, genoux, bassin, buste, tete, epauleD, coudeD, epauleG, coudeG] = os as [
    THREE.Bone,
    THREE.Bone,
    THREE.Bone,
    THREE.Bone,
    THREE.Bone,
    THREE.Bone,
    THREE.Bone,
    THREE.Bone,
    THREE.Bone,
  ];
  os.forEach((o, i) => os[PARENTS[i] ?? -1]?.add(o));
  incline.add(socle);
  socle.updateMatrixWorld(true);
  const squelette = new THREE.Skeleton(os);

  const matiere = matieres();
  let ici = finEntete;
  const lire = (octets: number) => brut.slice(ici, (ici += octets));
  for (const p of pieces) {
    const points = new Int16Array(lire(p.points * 6));
    const triangles = new Uint16Array(lire(p.indices * 2));
    const normales = new Int8Array(lire(p.points * 3));
    const liens = new Uint8Array(lire(p.points * 3));
    const index = new Uint8Array(p.points * 4);
    const poids = new Float32Array(p.points * 4);
    for (let i = 0; i < p.points; i++) {
      const w = (liens[i * 3 + 2] ?? 0) / 255;
      index[i * 4] = liens[i * 3] ?? 0;
      index[i * 4 + 1] = liens[i * 3 + 1] ?? 0;
      poids[i * 4] = 1 - w;
      poids[i * 4 + 1] = w;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(
        Float32Array.from(points, (v) => v / 10000),
        3,
      ),
    );
    g.setAttribute("normal", new THREE.BufferAttribute(normales, 3, true));
    g.setAttribute("skinIndex", new THREE.BufferAttribute(index, 4));
    g.setAttribute("skinWeight", new THREE.BufferAttribute(poids, 4));
    g.setIndex(new THREE.BufferAttribute(triangles, 1));
    const m = new THREE.SkinnedMesh(g, matiere[p.matiere]);
    m.bind(squelette, new THREE.Matrix4());
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    incline.add(m);
  }
  groupe.add(incline);
  groupe.scale.setScalar(0.64);

  // Directions des bras au repos, pour les tendre du côté de la flèche choisie
  const bras = [
    { epaule: epauleD, coude: coudeD, z: 1 },
    { epaule: epauleG, coude: coudeG, z: -1 },
  ].map((b) => {
    const haut = new THREE.Vector3(-0.085, -0.25, 0.115 * b.z).normalize();
    const avant = new THREE.Vector3(0.185, -0.155, 0.015 * b.z).normalize();
    return {
      ...b,
      haut,
      tendu: new THREE.Quaternion().setFromUnitVectors(avant, haut),
      leve: 0,
      v: 0,
    };
  });
  const cible = new THREE.Vector3();
  const vise = new THREE.Quaternion();
  const euler = new THREE.Euler();

  // a : place sur le rond-point ; cap : direction ; acc : élan ; pli : flexion des genoux
  const e = { a: 2.9, v: 0, cap: 0, vCap: 0, acc: 0, vAcc: 0, pli: 0, vPli: 0, regard: 0 };

  return {
    groupe,
    placer(a: number) {
      e.a = a;
      e.v = 0;
    },
    /** Un pas d'animation vers la voie `choix` ; répond « vrai » tant qu'il roule. */
    avancer(dt: number, t: number, choix: number, cote: number, lacet: number) {
      const reste = ecartAngle(e.a, angles[choix] ?? 0);
      const voulu = Math.sign(reste) * Math.min(1.7, Math.sqrt(Math.abs(reste) * 2.6));
      const avant = Math.abs(e.v);
      e.v += (voulu - e.v) * Math.min(1, dt * 4.5);
      e.a += e.v * dt;
      const vit = Math.abs(e.v);
      const s = Math.sign(e.v) || 1;
      const arrive = vit < 0.35 && Math.abs(reste) < 0.12;

      // Il roule dans le sens de la marche, puis pivote face au visiteur
      const cap = arrive
        ? -Math.PI / 2 - lacet
        : Math.atan2(-Math.cos(e.a) * s, -Math.sin(e.a) * s);
      const ec = ecartAngle(e.cap, cap);
      [e.cap, e.vCap] = ressort(e.cap, e.vCap, e.cap + ec, arrive ? 38 : 90, arrive ? 11 : 17, dt);

      // Penché en avant pour accélérer, en arrière pour freiner, et vers l'intérieur du virage
      const elan = THREE.MathUtils.clamp(((vit - avant) / dt) * 0.055 + vit * 0.05, -0.2, 0.26);
      [e.acc, e.vAcc] = ressort(e.acc, e.vAcc, elan, 90, 13, dt);
      const pli = Math.min(1, vit * 0.55) + Math.abs(e.acc) * 1.2;
      [e.pli, e.vPli] = ressort(e.pli, e.vPli, pli, 80, 10, dt);
      const virage = s * vit * vit * 0.085;
      const equilibre = Math.sin(t * 0.0031) * 0.02;

      groupe.position.set(Math.cos(e.a) * rayon, 0.01, Math.sin(e.a) * rayon);
      groupe.rotation.y = e.cap;
      incline.rotation.set(virage, 0, -e.acc + equilibre * 0.6);
      genoux.position.copy(repos[1]!).add(cible.set(e.pli * 0.07, -e.pli * 0.03, 0));
      bassin.position.copy(repos[2]!).add(cible.set(-e.pli * 0.065, -e.pli * 0.085, 0));
      bassin.rotation.set(-virage * 0.45, 0, -e.pli * 0.12);
      buste.rotation.set(-virage * 0.3, -e.vCap * 0.05, -e.pli * 0.16 + equilibre);

      // Il regarde où il va, puis tend le bras du côté de la flèche
      e.regard += ((arrive ? 1 : 0) - e.regard) * Math.min(1, dt * 5);
      tete.rotation.set(
        -virage * 0.2,
        THREE.MathUtils.clamp(ec, -0.7, 0.7) * (1 - e.regard) + cote * 0.42 * e.regard,
        e.pli * 0.2 + 0.24 * e.regard,
      );
      for (const b of bras) {
        // Face au visiteur, sa gauche est à notre droite
        const but = arrive && Math.abs(ec) < 0.5 && b.z === -cote ? 1 : 0;
        [b.leve, b.v] = ressort(b.leve, b.v, but, 60, 10, dt);
        const k = THREE.MathUtils.clamp(b.leve, 0, 1.08);
        cible.set(0.16, 0.42 + 0.03 * Math.sin(t * 0.004), 0.88 * b.z).normalize();
        vise.setFromUnitVectors(b.haut, cible);
        euler.set(-b.z * (e.pli * 0.35 + vit * 0.12), 0, -0.1 * e.pli);
        b.epaule.quaternion.setFromEuler(euler).slerp(vise, k);
        b.coude.quaternion.identity().slerp(b.tendu, k * 0.92);
      }
      return Math.abs(reste) > 0.01 || vit > 0.01;
    },
  };
}
