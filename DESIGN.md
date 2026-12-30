# Design du Guide Formation IA

À lire avant de toucher au style du site. Les valeurs vivent dans `src/styles.css` : si ce fichier et le code se contredisent, corrigez l'un ou l'autre dans le même changement.

## L'idée

Le site aide à choisir sa voie : il parle le langage des **panneaux routiers**. Cinq voies, cinq couleurs, des numéros, des flèches. Le reste est sobre : fond blanc, encre foncée, beaucoup d'air, pas de décor gratuit.

## Les 5 voies

L'ordre de `CATEGORIES` (`src/lib/site.ts`) donne le numéro ; `voieNumber(slug)` le retrouve ; la classe `voie-1` à `voie-5` apporte les couleurs.

| Voie | Rubrique                           | Fond                          | Texte |
| ---- | ---------------------------------- | ----------------------------- | ----- |
| 1    | Devenir product builder            | `#0b4ea2` bleu                | blanc |
| 2    | Outils no-code et IA               | `#00694a` vert                | blanc |
| 3    | IA et automatisation en entreprise | `#ffffff` blanc, liseré encre | encre |
| 4    | Growth marketing avec l'IA         | `#74391b` brun                | blanc |
| 5    | Financer sa formation IA           | `#ffc72c` jaune, liseré encre | encre |

- Une couleur de voie veut toujours dire « cette voie ». Le vert, le brun et le jaune ne servent pas de décor ailleurs. Seules exceptions : le bleu, aussi couleur des liens, et le jaune du logo.
- **Voie 3 :** son panneau est blanc. Dans les blocs colorés, elle passe en encre (cadre, bouton) et en gris clair (fond).
- **Voie 5 :** texte encre sur le jaune, jamais blanc.

## Couleurs neutres

| Nom               | Valeur    | Usage                                                  |
| ----------------- | --------- | ------------------------------------------------------ |
| `paper`           | `#ffffff` | fond des pages                                         |
| `paper-light`     | `#eef3f6` | cartes, sections alternées                             |
| `sky`             | `#cfe3ef` | encadrés, bandeau d'accueil                            |
| `ink`             | `#16202b` | texte, boutons, pied de page                           |
| `ink-soft`        | `#4a5763` | texte secondaire                                       |
| `on-ink`          | `#dce4ea` | texte secondaire sur fond encre                        |
| `accent` / `link` | `#0b4ea2` | liens, numéros (survol `#072f63`)                      |
| `rule`            | `#c3ced6` | filets                                                 |
| `post`            | `#7c8791` | poteau des panneaux                                    |
| `danger`          | `#b3261e` | erreurs de formulaire, courbe « Manuel » du simulateur |

Pas de couleur écrite en dur dans une page : utiliser ces noms. Pas de texte encre sur `accent`, le contraste est trop faible. Pas de mode sombre.

## Texte

- **Échelle :** à partir de 1024 px de large, tout le site s'affiche à 80 % (`--echelle`, dans `src/styles.css`). Les tailles ci-dessous sont celles écrites dans le code, avant cette réduction. Une hauteur en `vh` se divise par `--echelle` pour remplir l'écran.
- **Police :** Overpass, droite et italique, servie par le site (`public/fonts`). Aucune autre.
- **Titres :** graisse 900, serrés (`-0.022em`).
- **H1 :** `text-[clamp(38px,4.8vw,68px)] leading-none tracking-[-0.03em]`. Plus grand sur l'accueil et la page 404 ; plus petit sur les pages légales, les pages de remerciement et `/tuto-shorts` (vidéo à côté du titre).
- **H2 :** `.titre-section` sur l'accueil et les rubriques, `clamp(28px,3.2vw,38px)` sur les pages de présentation.
- **`.note` :** la petite ligne en italique au-dessus d'un titre. Pas d'étiquettes en capitales.
- **Taille minimale : 15 px**, sauf dans un pictogramme, un graphique ou sur une petite vidéo.
- Titres français : `keepTogether()` évite un « ? » seul à la ligne.

## Blocs

- **Un seul bord gauche par page :** si une page contient des blocs larges (`.container-wide`), ses textes utilisent `.container-texte`, qui part du même bord. Une colonne étroite centrée (`max-w-[780px]`) est réservée aux pages faites uniquement de texte.

| Classe                                             | Rôle                                                |
| -------------------------------------------------- | --------------------------------------------------- |
| `.sheet`                                           | carte neutre                                        |
| `.encadre`                                         | encadré bleu ciel, sans lien avec une voie          |
| `.teinte voie-n`                                   | fond clair de la couleur de la voie                 |
| `.cadre-voie voie-n`                               | cadre épais de la couleur de la voie                |
| `.panneau`, `.cartouche`, `.itineraire`, `.poteau` | les panneaux, les numéros, le parcours              |
| `.filigrane`                                       | logo gris très léger, derrière le texte d'une carte |

- **Arrondis :** 10 px pour les blocs, 6 px pour les boutons, champs et images, 4 px pour les petites étiquettes. Pas de pastilles arrondies ; seul le bouton « lecture » d'une vidéo est rond.
- Pas d'ombre portée, sauf dans la scène 3D de l'accueil. Seul dégradé admis : sous le titre posé sur une miniature de vidéo.

## Le poteau 3D de l'accueil

Le poteau existe en deux versions : la liste `.poteau` en HTML et CSS, et la scène 3D (`Poteau3D.tsx`, dossier `poteau-3d/`) qui la recouvre quand elle est prête.

- **La liste HTML reste la référence.** Elle porte les liens, les noms, les chiffres et les couleurs ; la 3D les relit. Changer une voie se fait donc au même endroit qu'avant.
- La liste s'affiche seule si la 3D tarde ou échoue, si l'appareil est trop lent, si le visiteur économise ses données ou coupe les animations.
- **La scène ne bouge que pour répondre :** une arrivée d'environ deux secondes, puis la souris, le doigt ou le clavier. Pas d'animation en boucle.
- **La gyroroue** s'arrête au repère de la voie choisie et tend le bras du côté de la flèche. Elle est sculptée par `scripts/sculpte-pilote.mjs`.
- C'est la seule scène 3D du site. Ailleurs, les panneaux restent plats.

## Boutons

- `.btn-ink` : action principale. `.btn-outline` : action secondaire. `.btn-paper` : sur un fond de couleur. `.lien` : lien fort.
- Dans `.teinte` et `.cadre-voie`, `.btn-ink` prend tout seul la couleur pleine de la voie et fonce au survol.

## Règles décidées

- **Bloc « Vous hésitez ? » :** toujours visible en entier à droite des guides ; c'est le sommaire qui défile. Fond clair et bouton plein à la couleur de la voie.
- **« Dans mon cas » :** fond clair de la voie. **« Ressource offerte » et « La formation qui correspond » :** cadre et bouton de la voie.
- **Questions fréquentes :** composant `Faq`, toutes repliées au départ.
- **Itinéraire d'une rubrique :** 9 étapes au plus (`PARCOURS_MAX`). Les guides classés à la main d'abord, puis les nouveaux, du plus ancien au plus récent. Le reste va dans « Les autres guides de la rubrique ».
- **Visuels de « Réalisations » :** une animation muette plutôt qu'une capture. Elle joue seulement quand elle est à l'écran, avec un bouton pause. Les boutons sont sous l'animation, jamais dessus. Composant `Animation`, fichiers associés dans `ANIMATIONS` (`realisations.tsx`).
- **Bloc auteur :** la photo de Matthieu à côté du texte.
- **Cartes d'outils :** le logo de la marque en filigrane ; un pictogramme simple si ce n'est pas une marque. Dans « Réalisations », le dessin en filigrane est toujours gris, quelle que soit l'image.

## Accessibilité

- Tout se lit sans JavaScript : menus et questions en `<details>`.
- Contour de focus encre, 3 px. Animations coupées si le visiteur le demande (`prefers-reduced-motion`), 3D comprise.
- La couleur n'est jamais seule : le numéro ou le nom de la voie l'accompagne.

## Hors périmètre

`automatisation.tsx`, `creation-site-web.tsx`, `audit-seo.tsx` et `boutique.tsx` ne sont plus que des redirections, comme dans `src/lib/permanent-redirect.ts` : les prestations sont sur optimatt.fr.
