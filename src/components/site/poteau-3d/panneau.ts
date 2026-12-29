import * as THREE from "three";

/** Mesures d'un panneau, en unités de la scène (1 unité = 100 px de dessin). */
export const L = 4.5;
export const H = 0.94;
const POINTE = 0.44;

export type VoiePanneau = {
  nom: string;
  /** « 9 guides, 59 min » ; vide si la voie n'a pas encore de guide. */
  duree: string;
  fond: string;
  lisere: string;
  texte: string;
};

/** Coupe un nom trop long en deux lignes, la première aussi longue que possible. */
export function enLignes(nom: string, tient: (texte: string) => boolean): string[] {
  if (tient(nom)) return [nom];
  const mots = nom.split(" ");
  for (let i = mots.length - 1; i > 0; i--) {
    const debut = mots.slice(0, i).join(" ");
    // Pas de petit mot (« en », « et ») seul au bout de la première ligne
    if (tient(debut) && (mots[i - 1]!.length > 2 || i === 1))
      return [debut, mots.slice(i).join(" ")];
  }
  return [nom];
}

/** Contour d'une flèche, pointe à droite (1) ou à gauche (-1) ; `m` l'agrandit. */
export function fleche(sens: number, m = 0) {
  const w = L / 2 + m;
  const h = H / 2 + m;
  const r = 0.05;
  const x = (v: number) => v * sens;
  const s = new THREE.Shape();
  s.moveTo(x(-w + r), -h);
  s.lineTo(x(w - POINTE), -h);
  s.lineTo(x(w + m * 0.5), 0);
  s.lineTo(x(w - POINTE), h);
  s.lineTo(x(-w + r), h);
  s.quadraticCurveTo(x(-w), h, x(-w), h - r);
  s.lineTo(x(-w), -h + r);
  s.quadraticCurveTo(x(-w), -h, x(-w + r), -h);
  return s;
}

/** Le panneau dessiné comme en CSS (`.panneau`), pour habiller la 3D. */
export function dessinPanneau(
  v: VoiePanneau,
  numero: number,
  sens: number,
  opts: { police: string; petitEcran: boolean; finesse: number },
) {
  const k = opts.petitEcran ? 3 : 4;
  const W = L * 100;
  const Hh = H * 100;
  const p = POINTE * 100;
  const toile = document.createElement("canvas");
  toile.width = W * k;
  toile.height = Hh * k;
  const x = toile.getContext("2d");
  if (!x) throw new Error("Dessin impossible");
  x.scale(k, k);
  x.fillStyle = v.lisere;
  x.fillRect(0, 0, W, Hh);
  const X = (a: number) => (sens > 0 ? a : W - a);
  x.fillStyle = v.fond;
  x.beginPath();
  x.moveTo(X(4), 4);
  x.lineTo(X(W - p - 2), 4);
  x.lineTo(X(W - 6), Hh / 2);
  x.lineTo(X(W - p - 2), Hh - 4);
  x.lineTo(X(4), Hh - 4);
  x.fill();

  const gauche = sens > 0 ? 24 : 58;
  const cote = 46;
  x.strokeStyle = v.lisere;
  x.lineWidth = 2.4;
  x.beginPath();
  x.roundRect(gauche, (Hh - cote) / 2, cote, cote, 6);
  x.stroke();
  x.fillStyle = v.texte;
  x.textAlign = "center";
  x.font = `900 28px ${opts.police}`;
  x.fillText(String(numero), gauche + cote / 2, Hh / 2 + 10);

  x.textAlign = "left";
  const tx = gauche + cote + 18;
  const place = W - tx - (sens > 0 ? p + 8 : 18);
  const petit = opts.petitEcran ? 21 : 18;
  const largeur = (texte: string, taille: number) => {
    x.font = `800 ${taille}px ${opts.police}`;
    return x.measureText(texte).width;
  };
  // Un nom à peine trop long rétrécit un peu, un nom vraiment long passe sur deux lignes
  const lignes = enLignes(v.nom, (t) => largeur(t, 25) <= place * 1.08);
  const taille = lignes.length > 1 ? 25 : 27;
  let y = !v.duree ? 56 : lignes.length > 1 ? (opts.petitEcran ? 31 : 34) : 45;
  if (!v.duree && lignes.length > 1) y = 43;
  for (const ligne of lignes) {
    const reduit = Math.min(taille, (taille * place) / largeur(ligne, taille));
    x.font = `800 ${reduit}px ${opts.police}`;
    x.fillText(ligne, tx, y);
    y += 25;
  }
  x.font = `italic 400 ${petit}px ${opts.police}`;
  x.fillText(v.duree, tx, y - 25 + petit + 6);

  const texture = new THREE.CanvasTexture(toile);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = opts.finesse;
  texture.repeat.set(1 / L, 1 / H);
  texture.offset.set(0.5, 0.5);
  return texture;
}
