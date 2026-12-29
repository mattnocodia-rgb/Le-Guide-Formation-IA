import * as THREE from "three";

import { H, L, dessinPanneau, fleche, type VoiePanneau } from "./panneau";
import { chargerPilote, ressort, type Pilote } from "./pilote";

/** Espacement et épaisseur des panneaux, hauteur du sol et du panneau le plus bas. */
const PAS = 1.06;
const EPAISSEUR = 0.27;
const SOL = -3.45;
const BAS = SOL + 1.3 + H / 2;
/** Orientation de chaque panneau au repos : presque de face, pour rester lisible. */
const REPOS = [-0.13, 0.15, -0.05, 0.1, -0.17];
/** Où s'arrête la gyroroue pour chaque voie, en radians, sur un cercle de ce rayon. */
const RAYON = 1.85;
const ANGLES = [62, 122, 34, 152, 8].map((d) => (d * Math.PI) / 180);

export type ScenePoteau = {
  /** Affiche la 3D ; `arrivee` joue la chute du poteau. */
  demarrer(arrivee: boolean): void;
  /** La caméra fonce vers le panneau choisi ; répond le sens de sa flèche à l'écran (1 ou -1). */
  partir(i: number): number;
  detruire(): void;
};

type Options = {
  toile: HTMLCanvasElement;
  /** Bandeau d'accueil, que la toile couvre en entier. */
  hero: HTMLElement;
  /** Liste des panneaux en HTML : elle donne la place du poteau et garde les vrais liens. */
  liste: HTMLElement;
  voies: VoiePanneau[];
  /** Appelé si l'appareil ne suit pas ou perd l'affichage 3D. */
  abandon(raison: "lent" | "perdu"): void;
};

/** Un studio simple pour les reflets : ciel clair et deux bandes lumineuses. */
function reflets(rendu: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  const g = new THREE.SphereGeometry(20, 32, 16);
  const couleurs: number[] = [];
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 20;
    const k = y > 0 ? 0.75 + y * 0.35 : 0.42 + (y + 1) * 0.2;
    couleurs.push(k * 0.95, k, k * 1.05);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(couleurs, 3));
  s.add(
    new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })),
  );
  const lumiere = new THREE.MeshBasicMaterial({
    color: new THREE.Color(5, 5, 5),
    side: THREE.DoubleSide,
  });
  for (const [x, w] of [
    [-9, 2.4],
    [8, 1.2],
  ] as const) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 16), lumiere);
    b.position.set(x, 3, 9);
    b.lookAt(0, 0, 0);
    s.add(b);
  }
  const p = new THREE.PMREMGenerator(rendu);
  const { texture } = p.fromScene(s, 0.03);
  p.dispose();
  return texture;
}

export async function creerScene(o: Options): Promise<ScenePoteau> {
  const { toile, hero, liste, voies } = o;
  const police = getComputedStyle(liste).fontFamily;
  const chargementPilote = chargerPilote(RAYON, ANGLES).catch(() => null);
  await Promise.all(
    ["800 27px", "900 27px", "italic 400 17px"].map((f) => document.fonts.load(`${f} ${police}`)),
  );

  const rendu = new THREE.WebGLRenderer({
    canvas: toile,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const monde = new THREE.Group();
  scene.add(monde);
  scene.environment = reflets(rendu);
  scene.environmentIntensity = 0.62;

  const soleil = new THREE.DirectionalLight("#fff6e6", 1.7);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, {
    left: -5,
    right: 5,
    top: 5,
    bottom: -5,
    near: 1,
    far: 30,
  });
  soleil.shadow.radius = 7;
  soleil.shadow.intensity = 0.55;
  soleil.shadow.bias = -0.0006;
  soleil.shadow.normalBias = 0.02;
  scene.add(soleil, soleil.target);

  /* Le poteau */
  const acier = new THREE.MeshStandardMaterial({
    color: "#99a4ad",
    metalness: 0.85,
    roughness: 0.33,
  });
  const alu = new THREE.MeshStandardMaterial({
    color: "#c3ccd2",
    metalness: 0.75,
    roughness: 0.36,
  });
  const mat = new THREE.Group();
  monde.add(mat);
  const haut = BAS + (voies.length - 1) * PAS + H / 2 + 0.34;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, haut - SOL, 40), acier);
  tube.position.y = (haut + SOL) / 2;
  const bouchon = new THREE.Mesh(new THREE.SphereGeometry(0.108, 32, 12, 0, 7, 0, 1.6), acier);
  bouchon.position.y = haut;
  bouchon.scale.y = 0.55;
  const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.1, 40), acier);
  pied.position.y = SOL + 0.05;
  for (const m of [tube, bouchon, pied]) {
    m.castShadow = m.receiveShadow = true;
    mat.add(m);
  }

  /* Les panneaux, imprimés des deux côtés : le poteau se lit aussi de dos */
  const dessin = {
    police,
    petitEcran: innerWidth < 1024,
    finesse: rendu.capabilities.getMaxAnisotropy(),
  };
  const panneaux = voies.map((v, i) => {
    const sens = i % 2 ? -1 : 1;
    const g = new THREE.Group();
    const c = new THREE.Group();
    g.position.y = BAS + (voies.length - 1 - i) * PAS;
    const corps = new THREE.Mesh(
      new THREE.ExtrudeGeometry(fleche(sens), {
        depth: EPAISSEUR - 0.03,
        bevelThickness: 0.015,
        bevelSize: 0.012,
        bevelSegments: 2,
      }),
      alu,
    );
    corps.position.z = -(EPAISSEUR - 0.03) / 2;
    corps.castShadow = corps.receiveShadow = true;
    c.add(corps);
    for (const dos of [false, true]) {
      const s = dos ? -sens : sens;
      const face = new THREE.Mesh(
        new THREE.ShapeGeometry(fleche(s)),
        new THREE.MeshPhysicalMaterial({
          map: dessinPanneau(v, i + 1, s, dessin),
          roughness: 0.5,
          specularIntensity: 0.25,
          clearcoat: 0.16,
          clearcoatRoughness: 0.12,
        }),
      );
      face.position.z = (dos ? -1 : 1) * (EPAISSEUR / 2 + 0.004);
      face.rotation.y = dos ? Math.PI : 0;
      face.receiveShadow = true;
      c.add(face);
    }
    // Contour de focus, pour la navigation au clavier
    const contour = fleche(sens, 0.1);
    contour.holes.push(new THREE.Path(fleche(sens, 0.045).getPoints()));
    const focus = new THREE.Mesh(
      new THREE.ShapeGeometry(contour),
      new THREE.MeshBasicMaterial({ color: "#16202b" }),
    );
    focus.position.z = EPAISSEUR / 2 + 0.01;
    focus.visible = false;
    c.add(focus);
    g.add(c);
    mat.add(g);
    // a : angle, z : mise en avant (0 à 1), et leurs vitesses ; depuis : début de l'ouverture
    return { g, c, corps, focus, sens, a: REPOS[i] ?? 0, va: 0, z: 0, vz: 0, depuis: 0 };
  });

  /* Au sol : un petit rond-point, avec un repère par voie */
  const sol = new THREE.Group();
  sol.position.y = SOL;
  monde.add(sol);
  const aPlat = (geo: THREE.BufferGeometry, color: string, y: number) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.receiveShadow = true;
    sol.add(m);
  };
  aPlat(new THREE.CircleGeometry(2.36, 96), "#ffffff", 0);
  aPlat(new THREE.RingGeometry(1.36, 2.3, 96), "#46525e", 0.004);
  aPlat(new THREE.CircleGeometry(1.3, 72), "#dbe7ee", 0.006);
  for (let i = 0; i < 30; i++) {
    const debut = (i / 30) * Math.PI * 2;
    aPlat(
      new THREE.RingGeometry(RAYON - 0.022, RAYON + 0.022, 4, 1, debut, 0.11),
      "#ffffff",
      0.008,
    );
  }
  voies.forEach((v, i) =>
    aPlat(new THREE.RingGeometry(2.02, 2.3, 10, 1, -(ANGLES[i] ?? 0) - 0.16, 0.32), v.fond, 0.01),
  );
  const pilote: Pilote | null = await chargementPilote;
  if (pilote) sol.add(pilote.groupe);

  /* État */
  const liens = [...liste.querySelectorAll<HTMLAnchorElement>("a")];
  let actif = false;
  let visible = true;
  let boucle = 0;
  let avant = 0;
  let eveil = 0;
  let dist = 15;
  let vise = -1;
  let focus = -1;
  let choix = 0;
  let depart = -1;
  let elanDepart = 0;
  // Souris (s) et sa version adoucie (r), rotation d'ensemble au doigt
  let sx = 0;
  let sy = 0;
  let rx = 0;
  let ry = 0;
  let tour = 0;
  let vTour = 0;
  let tire: { id: number; x: number; x0: number; t: number; bouge: boolean } | null = null;
  let vientDeGlisser = false;
  // Arrivée : chute, secousse à l'impact, apparition du sol
  let pose = true;
  let chute = 0;
  let vChute = 0;
  let secousse = 0;
  let vSecousse = 0;
  let echelleSol = 1;
  let vSol = 0;
  let mesures: number[] | null = [];
  const lampe = new THREE.Vector3();

  function cadrer() {
    const h = hero.getBoundingClientRect();
    const n = liste.getBoundingClientRect();
    if (!h.width || !n.height) return;
    rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    rendu.setSize(h.width, h.height, false);
    const unite = Math.min(n.width / 5, n.height / 7.75);
    const cx = n.left - h.left + n.width / 2;
    const cy = n.top - h.top + n.height / 2 - 0.12 * unite;
    dist = h.height / unite / 2 / Math.tan((cam.fov * Math.PI) / 360);
    cam.aspect = h.width / h.height;
    // Le centre de l'image se cale sur le poteau, pour ne pas le déformer
    cam.setViewOffset(h.width, h.height, h.width / 2 - cx, h.height / 2 - cy, h.width, h.height);
    reveiller();
  }

  /** Sens de la flèche à l'écran : inversé quand le poteau est vu de dos. */
  const sensVu = (i: number) => (panneaux[i]?.sens ?? 1) * (Math.cos(tour) < 0 ? -1 : 1);

  /** L'image n'est recalculée que lorsque quelque chose bouge. */
  function reveiller(ms = 2500) {
    eveil = Math.max(eveil, performance.now() + ms);
    if (actif && visible && !document.hidden && !boucle) {
      avant = performance.now();
      boucle = requestAnimationFrame(image);
    }
  }

  function pas(dt: number, t: number) {
    if (!pose) {
      vChute -= 60 * dt;
      chute += vChute * dt;
      if (chute <= 0) {
        chute = 0;
        pose = true;
        vSecousse = 0.55;
        vSol = 9;
        panneaux.forEach((p, i) => (p.depuis = t + 90 + 105 * i));
      }
    }
    [secousse, vSecousse] = ressort(secousse, vSecousse, 0, 260, 9, dt);
    if (pose) [echelleSol, vSol] = ressort(echelleSol, vSol, 1, 150, 15, dt);

    // Rotation d'ensemble : souris, doigt, inertie, puis retour face au visiteur
    rx += (sx - rx) * Math.min(1, dt * 5);
    ry += (sy - ry) * Math.min(1, dt * 5);
    if (!tire) {
      const face = Math.round((tour + vTour * 0.35) / Math.PI) * Math.PI;
      [tour, vTour] = ressort(tour, vTour, face, 16, 5.2, dt);
    }
    monde.rotation.set(ry * 0.05, tour + rx * 0.3, 0);
    mat.position.y = chute;
    mat.rotation.z = secousse * 0.12;
    sol.scale.setScalar(Math.max(0.001, echelleSol));

    const enAvant = depart >= 0 ? depart : vise >= 0 ? vise : focus;
    if (enAvant >= 0) choix = enAvant;
    panneaux.forEach((p, i) => {
      const choisi = i === enAvant;
      if (pose && t >= p.depuis) {
        // Le panneau visé se tourne vers le visiteur, côté le plus proche
        const m = monde.rotation.y;
        const but = choisi ? Math.round(m / Math.PI) * Math.PI - m : (REPOS[i] ?? 0);
        [p.a, p.va] = ressort(p.a, p.va, but, 95, 8.5, dt);
      }
      [p.z, p.vz] = ressort(p.z, p.vz, choisi ? 1 : 0, 170, 17, dt);
      p.g.rotation.y = p.a;
      p.c.scale.setScalar(1 + p.z * 0.045);
      p.c.position.x = p.sens * (0.2 + p.z * 0.1);
      p.focus.visible = i === focus && vise < 0;
    });

    if (pilote) {
      pilote.groupe.visible = pose && echelleSol > 0.5;
      if (pilote.groupe.visible) {
        if (pilote.avancer(dt, t, choix, sensVu(choix), monde.rotation.y))
          eveil = Math.max(eveil, t + 400);
      }
    }

    // La lumière suit la souris : le reflet glisse sur le métal
    lampe.set(-3.5 + rx * 7, 7.5 - ry * 2, 9);
    soleil.position.lerp(lampe, Math.min(1, dt * 6));
    scene.environmentRotation.y = rx * 0.9 + tour * 0.25;

    elanDepart += ((depart >= 0 ? 1 : 0) - elanDepart) * Math.min(1, dt * 7);
    const q = panneaux[Math.max(depart, 0)];
    const k = elanDepart * elanDepart;
    if (q)
      cam.position.set(
        sensVu(Math.max(depart, 0)) * 1.7 * k,
        q.g.position.y * k,
        dist * (1 - 0.72 * k),
      );
  }

  function image(t: number) {
    boucle = 0;
    const brut = t - avant;
    avant = t;
    const dt = Math.min(0.05, Math.max(0.001, brut / 1000));
    // Pas courts : les ressorts restent stables même si l'affichage ralentit
    const n = Math.ceil(dt / 0.009);
    for (let i = 0; i < n; i++) pas(dt / n, t);
    rendu.render(scene, cam);
    if (mesures && brut > 0 && mesures.push(brut) === 45) {
      const mediane = mesures.slice(8).sort((a, b) => a - b)[18] ?? 0;
      mesures = null;
      if (mediane > 42) return o.abandon("lent");
    }
    if (actif && visible && !document.hidden && (t < eveil || tire))
      boucle = requestAnimationFrame(image);
  }

  /* Souris, doigt, clavier. Le lien du panneau visé passe sous la souris : le clic, le clic
     molette et le menu du navigateur restent ceux d'un vrai lien. */
  const stop = new AbortController();
  const ecoute = { signal: stop.signal };
  const rayon = new THREE.Raycaster();
  const souris = new THREE.Vector2();
  function panneauSous(e: MouseEvent) {
    const r = toile.getBoundingClientRect();
    souris.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    rayon.setFromCamera(souris, cam);
    const touche = rayon.intersectObjects(
      panneaux.map((p) => p.corps),
      false,
    )[0];
    return touche ? panneaux.findIndex((p) => p.corps === touche.object) : -1;
  }
  function viser(i: number) {
    vise = i;
    liens.forEach((a, k) => a.classList.toggle("vise", k === i));
  }
  hero.addEventListener(
    "pointermove",
    (e) => {
      if (!actif || depart >= 0) return;
      if (e.pointerType === "mouse") {
        const n = liste.getBoundingClientRect();
        const borne = THREE.MathUtils.clamp;
        sx = borne((e.clientX - n.left - n.width / 2) / (innerWidth / 2), -1, 1);
        sy = borne((e.clientY - n.top - n.height / 2) / (n.height / 2), -1, 1);
        if (!tire?.bouge) viser(liste.contains(e.target as Node) ? panneauSous(e) : -1);
      }
      reveiller();
    },
    ecoute,
  );
  hero.addEventListener(
    "pointerleave",
    (e) => {
      // Au doigt, cet événement précède le clic : le panneau touché doit rester visé
      if (depart >= 0 || e.pointerType !== "mouse") return;
      sx = sy = 0;
      viser(-1);
      reveiller();
    },
    ecoute,
  );
  liste.addEventListener(
    "pointerdown",
    (e) => {
      vientDeGlisser = false;
      if (!actif || e.button || depart >= 0) return;
      viser(panneauSous(e));
      tire = { id: e.pointerId, x: e.clientX, x0: e.clientX, t: e.timeStamp, bouge: false };
      vTour = 0;
      reveiller();
    },
    ecoute,
  );
  liste.addEventListener(
    "pointermove",
    (e) => {
      if (!tire || e.pointerId !== tire.id) return;
      if (!tire.bouge && Math.abs(e.clientX - tire.x0) > 7) {
        tire.bouge = true;
        viser(-1);
        liste.setPointerCapture(e.pointerId);
        liste.classList.add("tire");
      }
      if (!tire.bouge) return;
      const d = (e.clientX - tire.x) * 0.0085;
      const dt = Math.max(1, e.timeStamp - tire.t) / 1000;
      tour += d;
      vTour = THREE.MathUtils.clamp(vTour * 0.4 + (d / dt) * 0.6, -12, 12);
      // Les panneaux traînent un peu derrière le poteau
      panneaux.forEach((p, i) => (p.va -= d * (2 + i * 0.7)));
      tire.x = e.clientX;
      tire.t = e.timeStamp;
    },
    ecoute,
  );
  const lacher = (e: PointerEvent) => {
    if (!tire || e.pointerId !== tire.id) return;
    vientDeGlisser = tire.bouge;
    if (e.timeStamp - tire.t > 90) vTour = 0;
    tire = null;
    liste.classList.remove("tire");
    if (e.type === "pointercancel") viser(-1);
    reveiller(4000);
  };
  liste.addEventListener("pointerup", lacher, ecoute);
  liste.addEventListener("pointercancel", lacher, ecoute);
  liste.addEventListener("dragstart", (e) => actif && e.preventDefault(), ecoute);
  // Relâcher après avoir fait tourner le poteau n'ouvre pas de page
  liste.addEventListener(
    "click",
    (e) => {
      if (!vientDeGlisser) return;
      vientDeGlisser = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true, signal: stop.signal },
  );
  liens.forEach((a, i) => {
    a.addEventListener(
      "focus",
      () => {
        if (!a.matches(":focus-visible")) return;
        focus = i;
        reveiller();
      },
      ecoute,
    );
    a.addEventListener(
      "blur",
      () => {
        focus = -1;
        reveiller();
      },
      ecoute,
    );
  });
  document.addEventListener("visibilitychange", () => reveiller(), ecoute);
  toile.addEventListener("webglcontextlost", () => actif && o.abandon("perdu"), ecoute);
  const tailles = new ResizeObserver(cadrer);
  const vue = new IntersectionObserver(([x]) => {
    visible = x?.isIntersecting ?? true;
    reveiller();
  });

  return {
    demarrer(arrivee) {
      actif = true;
      cadrer();
      tailles.observe(hero);
      vue.observe(hero);
      soleil.position.set(-3.5, 7.5, 9);
      if (arrivee) {
        pose = false;
        chute = 8;
        vChute = -6;
        echelleSol = 0;
        // Les panneaux arrivent de profil, puis pivotent
        for (const p of panneaux) {
          p.a = p.sens * -1.5;
          p.depuis = Infinity;
        }
        pilote?.placer(3.9);
      }
      reveiller(5000);
    },
    partir(i) {
      depart = i;
      reveiller(1500);
      return sensVu(i);
    },
    detruire() {
      actif = false;
      cancelAnimationFrame(boucle);
      stop.abort();
      tailles.disconnect();
      vue.disconnect();
      liens.forEach((a) => a.classList.remove("vise"));
      liste.classList.remove("tire");
      rendu.dispose();
      rendu.forceContextLoss();
    },
  };
}
