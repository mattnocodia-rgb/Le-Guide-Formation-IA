/**
 * Content of the five category pages (« rubriques »). Each rubrique is the entry point to one
 * École Cube programme: what the job or skill is, the matching programme, the author's own
 * experience, the reading order of its guides, and a FAQ (served as FAQPage).
 *
 * Markdown is rendered on the server (markdown.server.ts). Facts carry their source and date;
 * École Cube prices and durations were read on ecole.cube.fr on 7 December 2026: check them again
 * before changing a figure.
 */

export type CategoryGuide = {
  /** H1 of the page. */
  h1: string;
  /** <title>, 60 characters at most. */
  metaTitle: string;
  /** Meta description, 155 characters at most. */
  metaDescription: string;
  /** Direct answer under the H1 (40 to 70 words). */
  intro: string;
  /** The matching École Cube programme, shown in a box with partner links. */
  cube: {
    title: string;
    facts: string[];
    links: { label: string; linkId: string }[];
  };
  /** Main text, H2 as questions. */
  body: string;
  /** Reading order: article slug and why to read it. The rubrique's other articles follow on their own. */
  parcours: { slug: string; why: string }[];
  /** « ### Question » then the answer, like the articles' FAQ field. */
  faq: string;
  sources: string;
  updated: string;
};

/** Airtable « links » records (table tblmEC5w2FEWaOwLV). */
const LINK = {
  programmes: "recFLSPd9s1TlddYs",
  rdv: "recv2LbKtwYQiq7Oc",
  devIa: "recomPRTnDfXsTMZn",
  automatisation: "recQHEBzXF58enzph",
  ia: "reccas0XbIuZKF7Ag",
  growth: "recx7ogoaKusyAgD3",
  seoGeo: "recoy0MvBpR1JSeTP",
  acquisition: "recMxEbXASUtEOhUv",
} as const;

export const CATEGORY_GUIDES: Record<string, CategoryGuide> = {
  "metier-reconversion": {
    h1: "Devenir product builder : le métier, la formation, par où commencer",
    metaTitle: "Devenir product builder : le métier et la formation en 2026",
    metaDescription:
      "Product builder : ce que fait le métier, ce qu'il rapporte, les formations RNCP pour y accéder et le parcours d'un certifié de l'École Cube.",
    intro:
      "Un product builder conçoit et construit des applications, des sites et des automatisations avec des outils no-code et l'IA, sans écrire de code. On y accède le plus souvent par une formation certifiante de quelques mois. J'ai obtenu le titre **Product Builder No-Code (RNCP39108, niveau 6)** de l'École Cube le 29 septembre 2025 : cette rubrique rassemble ce que j'aurais voulu savoir avant de me lancer.",
    cube: {
      title: "Formation Product Builder No-Code & IA",
      facts: [
        "Titre RNCP39108, niveau 6 (bac +3/4), reconnu par l'État",
        "6 mois à temps partiel, 400 heures, à distance",
        "6 990 €, finançable par le CPF, un OPCO ou l'entreprise",
        "Taux de réussite à la certification : 86 %, selon l'école",
      ],
      links: [
        { label: "Programmes et tarifs 2026", linkId: LINK.programmes },
        { label: "Échanger avec l'école sur mon projet", linkId: LINK.rdv },
      ],
    },
    body: `## Que fait un product builder au quotidien ?

Un product builder transforme un besoin métier en outil qui fonctionne : une base de données dans Airtable, des automatisations dans Make ou n8n, une application dans Bubble ou Lovable. Il cadre le besoin avec le client, choisit les outils, construit, teste et documente. Sa différence avec un développeur : il assemble des outils existants plutôt que d'écrire du code, ce qui lui permet de livrer une première version en quelques jours. Le détail du métier est dans [devenir product builder](/devenir-product-builder).

## Combien gagne un product builder ?

Il n'existe pas de statistique officielle, le métier est trop récent. L'École Cube affiche, sur sa page de formation consultée le 7 décembre 2026, 35 000 à 45 000 € brut par an en début de carrière, 45 000 à 65 000 € ensuite, et 400 à 800 € par jour en freelance. Pour un repère indépendant des écoles, le barème TJMètre 2026 situe le tarif journalier médian d'un chef de projet ou product manager freelance autour de 595 €, entre 450 et 800 € selon la séniorité.

## Quelle formation pour devenir product builder ?

Au moins dix titres RNCP de niveau 6 mènent au métier, comparés dans [le comparatif des formations Product Builder RNCP](/formation-product-builder-rncp-comparatif). Un titre RNCP a un avantage concret en 2026 : le CPF le finance sans le plafond de 1 500 € qui touche les certifications RS.

| Formation de l'École Cube | Durée | Certification | Prix |
|---|---|---|---|
| Product Builder No-Code & IA | 6 mois à temps partiel (400 h) | Titre RNCP39108, niveau 6 | 6 990 € |
| Automatisations & agents IA | 4 mois à temps partiel (100 h) | Un bloc du RNCP39108 | 3 990 € |
| Développement d'applications IA | 4 mois à temps partiel (100 h) | Un bloc du RNCP39108 | 3 990 € |
| Gestion de projet IA | 4 mois à temps partiel (100 h) | Un bloc du RNCP39108 | 3 990 € |

*Prix et durées relevés sur ecole.cube.fr le 7 décembre 2026.*

## Comment se passe la formation, de l'intérieur ?

J'ai suivi le bootcamp Product Builder de l'été 2025 : 9 semaines à temps plein, 400 heures. Le parcours enchaînait Framer, Airtable, Make, Bubble, la sécurité des applications, la gestion de produit et n8n, avec des masterclass sur l'IA, la gestion client ou LinkedIn. Chaque compétence se valide sur un cas d'entreprise : centraliser le suivi de chantier d'une entreprise de rénovation nantaise avec Airtable, Make et l'IA, ou concevoir dans Figma et Bubble une application qui met en relation les mentors et les start-ups d'un incubateur. Mon retour complet, avec les limites, est dans [mon avis sur l'École Cube](/bootcamp-product-builder-retour-experience).

## Le métier est-il fait pour vous ?

Le métier convient à ceux qui aiment résoudre des problèmes concrets et apprendre de nouveaux outils chaque mois. Selon une étude de l'École Cube présentée en masterclass, 90 % de ses certifiés sont en emploi six mois après la certification, et 60 % exercent comme product builder ; les autres appliquent ces compétences dans leur métier d'origine. C'est mon cas : je les utilise dans mon métier de responsable commercial. Avant de vous engager, lisez [les métiers de l'IA accessibles sans coder](/metiers-ia-sans-coder) et, si vous changez de voie en milieu de carrière, [se reconvertir dans le numérique à 40 ans](/reconversion-numerique-40-ans).

## Salarié ou freelance ?

Le métier s'exerce surtout en indépendant pour l'instant. La micro-entreprise est le statut le plus simple pour démarrer, avec un plafond de 83 600 € de chiffre d'affaires par an pour les prestations de services de 2026 à 2028. Les trois sujets qui font la différence au lancement sont le statut et le contrat, le portfolio, et la conduite d'un projet client : ils ont chacun leur guide dans l'itinéraire en haut de page.`,
    parcours: [
      {
        slug: "devenir-product-builder",
        why: "Le métier, les compétences, les salaires et les titres qui y mènent.",
      },
      {
        slug: "bootcamp-product-builder-retour-experience",
        why: "Mon retour sur le bootcamp de l'École Cube, avec ses limites.",
      },
      {
        slug: "formation-product-builder-rncp-comparatif",
        why: "Les titres RNCP de product builder comparés en 2026.",
      },
      {
        slug: "metiers-ia-sans-coder",
        why: "Les autres métiers de l'IA accessibles sans coder ni diplôme.",
      },
      {
        slug: "reconversion-numerique-40-ans",
        why: "Changer de voie en milieu de carrière : financements et étapes.",
      },
      {
        slug: "valider-idee-startup-90-jours",
        why: "Tester une idée de produit avant de la construire.",
      },
      {
        slug: "product-builder-freelance",
        why: "Statut, coût de lancement, premiers clients, tarifs et contrat.",
      },
      {
        slug: "portfolio-product-builder",
        why: "Quoi montrer pour décrocher une première mission.",
      },
      {
        slug: "gestion-projet-client-no-code",
        why: "Mener un projet client de A à Z en 6 étapes.",
      },
    ],
    faq: `### Faut-il savoir coder pour devenir product builder ?
Non. Le product builder travaille avec des outils no-code comme Airtable, Make, n8n ou Bubble, et avec des assistants IA comme Claude Code. Il doit en revanche comprendre la logique d'une base de données, d'une API et d'un parcours utilisateur, ce qu'enseignent les formations du métier.

### Combien de temps faut-il pour devenir product builder ?
Comptez de 9 semaines à temps plein à 6 mois à temps partiel pour une formation certifiante, puis quelques mois de projets pour être autonome. La formation Product Builder de l'École Cube dure 6 mois à temps partiel (400 heures) en 2026 ; je l'ai suivie en bootcamp de 9 semaines à temps plein en 2025.

### Le titre Product Builder de l'École Cube est-il reconnu ?
Oui. Le titre Product Builder No-Code est enregistré au RNCP sous le numéro RNCP39108, au niveau 6, équivalent bac +3/4, par décision de France Compétences du 31 mai 2024. Il est éligible au CPF.

### Peut-on financer la formation avec le CPF ?
Oui, les titres RNCP sont éligibles au CPF et ne sont pas soumis au plafond de 1 500 € des certifications RS. Le solde CPF ne couvre souvent pas tout : les règles et les compléments possibles sont dans la rubrique [financer sa formation IA](/categorie/financement).

### L'IA va-t-elle remplacer le product builder ?
L'IA produit déjà une première version d'application en quelques minutes, mais elle ne cadre pas le besoin, n'arbitre pas les priorités et ne garantit ni la sécurité ni la maintenance. Le métier évolue vers plus de conception et de conseil, et moins d'assemblage manuel.`,
    sources: `- École Cube, page « Formation Product Builder certifiante », consultée le 07/12/2026
- France Compétences, fiche RNCP39108 « Product Builder No-Code », enregistrement du 31/05/2024
- TJMètre 2026, relayé par Freelance Solution (tarifs journaliers des chefs de projet et product managers freelance)
- Service-Public.fr, plafonds de chiffre d'affaires de la micro-entreprise 2026-2028`,
    updated: "2026-12-07",
  },

  "outils-vibe-coding": {
    h1: "Outils no-code et IA : lesquels apprendre, et dans quel ordre",
    metaTitle: "Outils no-code et IA : lesquels apprendre, dans quel ordre",
    metaDescription:
      "Airtable, Make, n8n, Bubble, Lovable, Claude Code : à quoi sert chaque outil no-code et IA, lequel apprendre en premier et comment s'y former.",
    intro:
      "Pour construire sans coder en 2026, on combine quatre familles d'outils : une base de données (Airtable), un outil d'automatisation (Make ou n8n), un constructeur d'applications (Bubble ou Lovable) et un assistant de développement IA (Claude Code). Commencez par Airtable et Make : la plupart de mes réalisations reposent sur ces deux outils.",
    cube: {
      title: "Formations outils et Développement d'applications IA",
      facts: [
        "Formations outils : Lovable, n8n, Make, Figma, Bubble, Webflow, Airtable, Notion",
        "Formation n8n : 3 mois à temps partiel (30 h), 1 590 €",
        "Développement d'applications IA : 4 mois (100 h), 3 990 €, bloc du titre RNCP39108",
        "À distance, finançable par le CPF, un OPCO ou l'entreprise",
      ],
      links: [
        { label: "Formations Développement IA", linkId: LINK.devIa },
        { label: "Programme Automatisation & agents IA", linkId: LINK.automatisation },
      ],
    },
    body: `## À quoi sert chaque outil ?

Chaque outil no-code couvre une couche d'une application : les données, la logique, l'interface. Le tableau ci-dessous résume le rôle de chacun.

| Famille | Outils | À quoi ça sert |
|---|---|---|
| Base de données | Airtable, Notion | Stocker et relier les données, créer des interfaces internes |
| Automatisation | Make, n8n | Connecter les applications et déclencher des actions, avec ou sans IA |
| Application et site | Bubble, Lovable, Webflow, Framer | Construire l'interface que l'utilisateur voit |
| Design | Figma, Claude Design | Maquetter avant de construire |
| Développement assisté par IA | Claude Code | Faire écrire, tester et corriger le code par un agent IA |

## Par quel outil commencer ?

Commencez par Airtable, puis Make : une base de données bien construite et une première automatisation suffisent pour livrer une mission utile à une petite entreprise. Le parcours Product Builder que j'ai suivi en 2025 enchaînait Framer, Airtable, Make, Bubble, puis n8n. Mes réalisations reposent surtout sur Airtable et Make, et ce site est lui-même piloté depuis Airtable.

## Make ou n8n ?

Make est plus simple à prendre en main et suffit à la plupart des automatisations de PME. n8n est open source, peut s'héberger soi-même et se prête mieux aux agents IA complexes. Le comparatif complet, avec les tarifs 2026, est dans [n8n ou Make : quelle formation choisir](/n8n-ou-make), et les manières d'apprendre n8n, des cours officiels gratuits aux formations certifiantes, dans [formation n8n](/formation-n8n).

## Lovable, Bubble ou Claude Code ?

Lovable génère une application à partir d'une description en langage naturel : c'est le vibe coding, rapide pour un prototype. Bubble construit l'application visuellement et garde chaque règle sous vos yeux, ce qui rassure pour un produit en production. Claude Code va plus loin : un agent IA écrit et modifie le code dans un vrai projet, ce qui demande une méthode. Pour passer du prototype à un produit solide, lisez [le Spec Driven Development avec Claude Code](/spec-driven-development-claude-code) et [le context engineering](/context-engineering-definition).

## Faut-il une formation pour apprendre ces outils ?

Les cours officiels suffisent pour découvrir un outil : ceux de n8n sont gratuits et délivrent un certificat de réussite. Une formation accompagnée sert à autre chose : apprendre à combiner les outils sur un projet réel, avec des retours d'un formateur. L'École Cube propose des formations courtes par outil et une formation Développement d'applications IA de 100 heures, qui valide un bloc du titre Product Builder.`,
    parcours: [
      {
        slug: "claude-code-sans-savoir-coder",
        why: "Ce que fait Claude Code et comment l'utiliser sans savoir coder.",
      },
      {
        slug: "vibe-coding-lovable",
        why: "Construire une application avec Lovable, et ses limites.",
      },
      {
        slug: "spec-driven-development-claude-code",
        why: "Passer du vibe coding à une vraie méthode de développement.",
      },
      {
        slug: "context-engineering-definition",
        why: "Pourquoi le contexte compte plus que le prompt.",
      },
      { slug: "skills-claude", why: "Créer ses propres compétences dans Claude." },
      { slug: "claude-design", why: "Maquetter une application avec Claude Design." },
      {
        slug: "design-ux-ui-no-code",
        why: "Les bases du design pour des applications agréables à utiliser.",
      },
      { slug: "n8n-ou-make", why: "Choisir son outil d'automatisation." },
      { slug: "formation-n8n", why: "Apprendre n8n : gratuit, accompagné ou certifiant." },
    ],
    faq: `### Quel outil no-code apprendre en premier ?
Airtable, puis Make. Airtable apprend à structurer des données, Make à les faire circuler entre applications. Ensemble, ils couvrent la majorité des besoins d'automatisation d'une petite entreprise et servent de base pour apprendre ensuite Bubble, Lovable ou n8n.

### Make ou n8n, lequel choisir ?
Make est plus simple et convient à la plupart des PME. n8n est open source, s'héberge soi-même et convient mieux aux agents IA complexes. Beaucoup de product builders commencent par Make et ajoutent n8n quand un client en a besoin.

### Le vibe coding remplace-t-il le no-code ?
Non, il le complète. Lovable ou Claude Code produisent vite un prototype, mais une application en production demande toujours une base de données bien conçue, des automatisations fiables et des règles de sécurité, que l'on apprend avec les outils no-code.

### Combien coûtent ces outils ?
La plupart ont une offre gratuite limitée. En 2026, l'offre Pro de Lovable démarre à 25 € par mois et l'offre Starter de n8n en ligne à 24 € par mois pour 2 500 exécutions. Les tarifs détaillés sont dans les guides de chaque outil.

### Peut-on apprendre ces outils gratuitement ?
Oui pour les bases : les cours officiels de n8n, d'Airtable ou de Make sont gratuits. Une formation payante apporte un projet complet, des retours personnalisés et, pour les formations certifiantes, un titre finançable par le CPF.`,
    sources: `- École Cube, pages des formations n8n et Développement d'applications IA, consultées le 07/12/2026
- Lovable et n8n, pages de tarifs, consultées en novembre 2026 (détail dans les guides de chaque outil)`,
    updated: "2026-12-07",
  },

  "ia-en-entreprise": {
    h1: "IA et automatisation en entreprise : repérer, construire, former",
    metaTitle: "IA et automatisation en entreprise : par où commencer",
    metaDescription:
      "Agents IA, automatisations, audit, AI Act, formation des équipes : comment une entreprise tire vraiment profit de l'IA en 2026, chiffres sourcés.",
    intro:
      "Une entreprise tire profit de l'IA quand elle l'applique à des tâches précises et répétitives, pas en distribuant des abonnements. Le baromètre des ETI de Bpifrance Le Lab (juin 2026) le montre : 77 % des dirigeants disent que leurs équipes utilisent l'IA générative, mais 17 % seulement des ETI utilisatrices constatent un gain de temps. Cette rubrique explique comment combler cet écart.",
    cube: {
      title: "IA générative, Automatisations & agents IA, Gestion de projet IA",
      facts: [
        "IA générative : 7 semaines à temps partiel (30 h), 1 650 €, certification RS6776",
        "Automatisations & agents IA : 4 mois (100 h), 3 990 €, bloc du titre RNCP39108",
        "Gestion de projet IA : 4 mois (100 h), 3 990 €, bloc du titre RNCP39108",
        "À distance, finançable par le CPF, un OPCO ou l'entreprise",
      ],
      links: [
        { label: "Programme et syllabus IA", linkId: LINK.ia },
        { label: "Programme Automatisation & agents IA", linkId: LINK.automatisation },
      ],
    },
    body: `## Où en sont les entreprises avec l'IA ?

L'usage progresse plus vite que la formation. Selon l'enquête ViaVoice pour l'Observatoire de l'IA responsable 2026 (Impact AI, KPMG France et Bouygues), 47 % des salariés du privé utilisent l'IA générative au travail, mais 23 % seulement ont été formés à l'IA responsable. L'écart est plus marqué dans les secteurs traditionnels : dans l'étude de l'Observatoire des métiers du BTP publiée en janvier 2026, moins de 10 % des 621 entreprises interrogées utilisent l'IA, et 36 % envisagent de le faire. Un chiffre qui parle à l'ingénieur BTP de formation que je suis.

## Qu'est-ce qu'un agent IA ?

Un agent IA est un programme qui reçoit un objectif, décide des étapes et agit dans d'autres outils (envoyer un e-mail, mettre à jour un CRM, rédiger un devis), là où un chatbot se contente de répondre. On en construit aujourd'hui sans coder avec Make ou n8n. Définition, exemples et méthode : [agent IA, définition et exemples](/agents-ia-definition-exemples).

## Où l'IA fait-elle vraiment gagner du temps ?

Les meilleurs cas d'usage sont les tâches répétitives, fréquentes et bien décrites : ressaisie de factures, relances, tri d'e-mails, comptes rendus, suivi de chantier. Un audit IA sert à les repérer avant de choisir des outils ; en France, en 2026, il coûte le plus souvent entre 2 000 et 8 000 € pour une PME et dure 4 à 6 semaines. La méthode, avec un cas réel : [audit IA en entreprise](/audit-ia-entreprise).

## Que change l'AI Act en 2026 ?

L'AI Act européen classe les usages de l'IA par niveau de risque. Les pratiques interdites le sont depuis 2025, les obligations de transparence s'appliquent depuis août 2026, et les manquements les plus graves sont sanctionnés jusqu'à 35 millions d'euros ou 7 % du chiffre d'affaires mondial. Le calendrier après l'Omnibus numérique de juillet 2026 est dans [AI Act 2026](/ai-act-2026-entreprises).

## Comment former ses équipes ?

La formation fait la différence : selon le même observatoire, 90 % des salariés formés utilisent l'IA générative, contre 47 % en moyenne. Une formation courte aux usages suffit pour la plupart des postes ; ceux qui construisent les automatisations ont besoin d'une formation plus longue, sur projet. Le choix selon votre objectif et les financements sont dans [se former à l'IA générative quand on est salarié](/se-former-ia-generative-salarie).

## Ce que j'en fais au quotidien

Responsable commercial, j'ai construit pour mon équipe un CRM qui se remplit seul, le tri automatique des e-mails et des assistants de veille, avec Airtable, Make et l'IA. Pendant ma formation, j'ai travaillé sur un cas proche du terrain : centraliser devis, plannings et photos de chantier d'une entreprise artisanale de rénovation. Si vous voulez proposer ces services, lisez [vendre des automatisations et des agents IA](/vendre-automatisations-agents-ia).`,
    parcours: [
      {
        slug: "agents-ia-definition-exemples",
        why: "Ce qu'est un agent IA et comment en créer un sans coder.",
      },
      {
        slug: "audit-ia-entreprise",
        why: "Repérer où l'IA fera gagner du temps, avec un cas réel.",
      },
      { slug: "ai-act-2026-entreprises", why: "Ce que l'AI Act impose en 2026 à un projet IA." },
      {
        slug: "se-former-ia-generative-salarie",
        why: "Se former à l'IA générative quand on est salarié.",
      },
      {
        slug: "vendre-automatisations-agents-ia",
        why: "Clients, offre et prix pour vendre des automatisations.",
      },
    ],
    faq: `### Par où commencer pour utiliser l'IA dans une PME ?
Listez les tâches répétitives qui prennent le plus de temps chaque semaine, puis choisissez-en une seule, simple et mesurable, pour un premier projet. Un audit IA formalise cette démarche ; une PME peut aussi la mener seule avec une grille d'observation.

### Quelle différence entre une automatisation et un agent IA ?
Une automatisation suit toujours le même scénario, défini à l'avance. Un agent IA reçoit un objectif et décide lui-même des étapes, ce qui le rend plus souple mais demande plus de contrôle. Les deux se construisent sans coder avec Make ou n8n.

### L'AI Act concerne-t-il les petites entreprises ?
Oui, dès qu'elles utilisent ou fournissent un système d'IA, mais la plupart des usages courants sont à risque minimal. Les obligations de transparence, comme signaler un contenu généré par IA, s'appliquent depuis août 2026.

### Combien coûte un audit IA ?
En France, en 2026, un audit IA de PME coûte le plus souvent entre 2 000 et 8 000 €, selon le nombre d'entretiens, et dure 4 à 6 semaines pour une entreprise de 20 à 200 personnes.

### Quelle formation IA pour un salarié ?
Une formation courte aux usages de l'IA générative suffit pour la plupart des postes, par exemple celle de l'École Cube, 30 heures sur 7 semaines. Pour construire des automatisations, visez une formation de 100 heures sur projet. Le cofinancement par l'employeur évite les 150 € de reste à charge du CPF.`,
    sources: `- Bpifrance Le Lab, baromètre des ETI, juin 2026
- Impact AI, KPMG France et Bouygues, Observatoire de l'IA responsable 2026 (enquête ViaVoice, 1 000 salariés, février 2026)
- Observatoire des métiers du BTP et Plein Sens, « Étude sur la perception et l'intégration des outils d'intelligence artificielle dans les entreprises du BTP », janvier 2026 — [metiers-btp.fr](https://www.metiers-btp.fr)
- Règlement (UE) 2024/1689 sur l'intelligence artificielle (AI Act)
- École Cube, pages des formations IA générative, Automatisations & agents IA et Gestion de projet IA, consultées le 07/12/2026`,
    updated: "2026-12-07",
  },

  "growth-marketing": {
    h1: "Growth marketing avec l'IA : trouver ses clients en 2026",
    metaTitle: "Growth marketing avec l'IA : trouver ses clients en 2026",
    metaDescription:
      "Positionnement, LinkedIn, prospection, visibilité dans Google et les IA : le growth marketing avec l'IA, par un commercial devenu product builder.",
    intro:
      "Le growth marketing consiste à trouver, convertir et fidéliser des clients en testant vite chaque canal, et l'IA accélère chaque étape : recherche de prospects, rédaction, analyse. Mais elle ne remplace ni un positionnement clair ni la relation. Responsable commercial depuis plusieurs années, je partage ici ce qui marche pour un freelance ou une petite entreprise qui se lance.",
    cube: {
      title: "Formation Growth Marketer IA",
      facts: [
        "Titre RNCP41337 « Chargé de marketing digital », niveau 6",
        "6 mois à temps partiel, 10 à 12 heures par semaine, 6 990 €",
        "Formations courtes : Acquisition organique IA (SEO) et Acquisition payante, 4 mois (100 h), 3 990 €",
        "À distance, finançable par le CPF, un OPCO ou l'entreprise",
      ],
      links: [
        { label: "Formations Growth", linkId: LINK.growth },
        { label: "Syllabus SEO & GEO", linkId: LINK.seoGeo },
        { label: "Formations Acquisition payante", linkId: LINK.acquisition },
      ],
    },
    body: `## Qu'est-ce que le growth marketing ?

Le growth marketing est une méthode d'acquisition qui teste vite de petites actions sur chaque étape du parcours client, mesure leur effet et garde ce qui marche. Il couvre le positionnement, les canaux (contenu, réseaux sociaux, référencement, publicité, prospection) et la conversion. L'École Cube y prépare par la formation Growth Marketer IA, qui mène au titre RNCP41337 de chargé de marketing digital, de niveau 6.

## Par quoi commencer ?

Par le positionnement : une phrase qui dit pour qui vous travaillez, quel problème vous réglez et pourquoi vous plutôt qu'un autre. Sans elle, aucun canal ne fonctionne. Les exercices pour la formuler, inspirés d'April Dunford, sont dans [positionnement marketing](/positionnement-marketing). Ensuite seulement viennent les canaux.

## Comment l'IA change-t-elle la prospection ?

L'acheteur s'informe de plus en plus seul. Selon Gartner, qui a interrogé 645 acheteurs B2B en 2025, 67 % préfèrent acheter sans commercial, mais 69 % veulent faire valider par un commercial ce que l'IA leur a dit. La prospection efficace ne consiste donc plus à envoyer plus de messages, mais à repérer des signaux d'achat et à bien préparer chaque rendez-vous, deux tâches où l'IA aide beaucoup. La méthode : [prospection commerciale et IA](/prospection-commerciale-ia).

## Comment se faire connaître sur LinkedIn ?

LinkedIn reste le premier canal pour un freelance ou une petite entreprise B2B en France. Ce qui fonctionne : deux ou trois thèmes tenus dans la durée, des posts tirés de votre expérience réelle et un rythme régulier. Payer pour booster un post apporte peu : l'intervenant d'une masterclass de l'École Cube a obtenu environ 5 000 impressions pour 70 €. La méthode complète : [stratégie de contenu LinkedIn](/strategie-contenu-linkedin).

## Comment être trouvé par Google et cité par les IA ?

Un contenu doit d'abord être trouvé par Google (SEO), puis compris (AEO) et enfin cité par les IA comme ChatGPT ou Perplexity (GEO). Les leviers sont simples : une réponse directe en début de page, des paragraphes compréhensibles seuls, des chiffres sourcés, un auteur identifié. Le fichier llms.txt, souvent présenté comme indispensable, est peu lu : selon Ahrefs, 97 % des sites qui en publient un n'ont reçu aucune requête pour ce fichier en mai 2026. Le détail : [GEO, être cité par les IA](/geo-etre-cite-par-les-ia).`,
    parcours: [
      {
        slug: "positionnement-marketing",
        why: "Formuler une offre que l'on comprend en une phrase.",
      },
      {
        slug: "strategie-contenu-linkedin",
        why: "Bâtir une présence LinkedIn qui amène des clients.",
      },
      {
        slug: "prospection-commerciale-ia",
        why: "Prospecter par signaux et préparer ses rendez-vous avec l'IA.",
      },
      { slug: "geo-etre-cite-par-les-ia", why: "Être trouvé par Google et cité par les IA." },
    ],
    faq: `### Qu'est-ce qu'un growth marketer ?
Un growth marketer pilote l'acquisition de clients par des tests rapides sur chaque canal : contenu, réseaux sociaux, référencement, publicité, e-mails. Il mesure tout et garde ce qui fonctionne. Le métier se prépare notamment par le titre RNCP41337 de chargé de marketing digital.

### L'IA remplace-t-elle le commercial ?
Non. Selon Gartner, 67 % des acheteurs B2B préfèrent acheter sans commercial, mais 69 % veulent faire valider par un commercial ce que l'IA leur a dit. L'IA prend en charge la recherche et la préparation ; la relation et la décision restent humaines.

### Faut-il payer pour être visible sur LinkedIn ?
Rarement au début. Un post régulier tiré de votre expérience apporte plus qu'un boost payant : dans un test présenté en masterclass, 70 € de boost n'ont ajouté qu'environ 5 000 impressions à un post déjà très vu.

### Le fichier llms.txt est-il utile pour être cité par les IA ?
Peu, à ce jour. Selon une étude d'Ahrefs sur environ 38 000 sites, 97 % de ceux qui publient un llms.txt n'ont reçu aucune requête pour ce fichier en mai 2026. Une réponse claire, sourcée et signée compte davantage.

### Quelle formation pour devenir growth marketer ?
L'École Cube propose la formation Growth Marketer IA, 6 mois à temps partiel pour 6 990 €, qui prépare au titre RNCP41337 de niveau 6, ainsi que des formations courtes de 100 heures en acquisition organique ou payante. Le titre RNCP est finançable par le CPF sans plafond.`,
    sources: `- Gartner, enquête auprès de 645 acheteurs B2B, août-septembre 2025
- Ahrefs, étude sur l'usage des fichiers llms.txt, mai 2026
- April Dunford, « Obviously Awesome » (méthode de positionnement)
- École Cube, pages des formations Growth Marketing, Acquisition organique IA et Acquisition payante, consultées le 07/12/2026`,
    updated: "2026-12-07",
  },

  financement: {
    h1: "Financer sa formation IA en 2026 : CPF, France Travail, employeur",
    metaTitle: "Financer sa formation IA en 2026 : CPF, France Travail",
    metaDescription:
      "CPF, France Travail, employeur, alternance : comment financer une formation IA en 2026, les règles qui ont changé et combien il reste à payer.",
    intro:
      "Une formation IA se finance surtout par le CPF, France Travail, l'employeur ou l'alternance. Deux règles ont changé en 2026 : le CPF laisse 150 € à votre charge depuis le 2 avril, sauf exceptions, et il ne finance plus que 1 500 € au maximum pour une formation qui mène à une certification RS. Les titres RNCP ne sont pas concernés par ce plafond.",
    cube: {
      title: "Les formations de l'École Cube et leur financement",
      facts: [
        "Titres RNCP (Product Builder, Growth Marketer IA) : 6 990 €, sans plafond CPF",
        "IA générative : 1 650 €, certification RS6776, donc soumise au plafond de 1 500 €",
        "Finançables par le CPF, un OPCO, l'entreprise ou en paiement échelonné",
        "Un chargé d'admission étudie votre situation avant l'inscription",
      ],
      links: [
        { label: "Échanger avec l'école sur mon financement", linkId: LINK.rdv },
        { label: "Programmes et tarifs 2026", linkId: LINK.programmes },
      ],
    },
    body: `## Quel financement selon votre situation ?

Le bon financement dépend d'abord de votre statut. Le tableau résume les dispositifs les plus utilisés en 2026 ; chaque ligne a son guide détaillé dans l'itinéraire en haut de page.

| Votre situation | Financements possibles | À savoir |
|---|---|---|
| Salarié | CPF, cofinancement de l'employeur (OPCO), projet de transition professionnelle | Le cofinancement de l'employeur évite les 150 € de reste à charge du CPF |
| Demandeur d'emploi | CPF, aide individuelle à la formation (AIF) de France Travail, POEC | Pas de reste à charge sur le CPF |
| Moins de 30 ans | Contrat d'apprentissage, de 16 à 29 ans révolus sauf exceptions | Formation payée par l'entreprise et l'OPCO, avec un salaire |
| 26 ans et plus | Contrat de professionnalisation | Au moins le Smic pour un demandeur d'emploi de 26 ans et plus |

## Combien reste-t-il à payer avec le CPF ?

Depuis le 2 avril 2026, chaque formation financée par le CPF laisse 150 € à votre charge, sauf pour les demandeurs d'emploi et en cas de cofinancement par l'employeur notamment. Le CPF se recharge de 500 € par an, dans la limite de 5 000 € : pour une formation à 6 990 €, comme le titre Product Builder de l'École Cube, le solde ne suffit souvent pas, et il faut un complément. Le calcul et les exemples sont dans [formation IA et CPF en 2026](/formation-ia-cpf-2026).

## Pourquoi vérifier si une formation est RNCP ou RS ?

Depuis le 26 février 2026, le CPF ne finance plus que 1 500 € au maximum pour une formation qui mène à une certification du répertoire spécifique (RS). Une formation RNCP n'a pas ce plafond. Exemple : la formation IA générative de l'École Cube coûte 1 650 € et mène à la certification RS6776, donc le CPF n'en couvre pas la totalité. Le code de la certification figure sur la fiche de la formation dans Mon Compte Formation.

## Comment se former quand on cherche un emploi ?

Un demandeur d'emploi utilise son CPF sans reste à charge et peut demander une aide individuelle à la formation (AIF) à France Travail pour compléter. Le plus important est de présenter un projet de formation relié à des offres d'emploi réelles. La méthode et les dispositifs : [se former à l'IA quand on est demandeur d'emploi](/formation-ia-demandeur-emploi-france-travail).

## Peut-on se former en restant payé ?

Oui, de trois façons : l'alternance (apprentissage jusqu'à 29 ans, contrat de professionnalisation après), le plan de formation de l'employeur, et le projet de transition professionnelle, qui maintient le salaire à 100 % jusqu'à deux fois le Smic pour un salarié en CDI qui change de métier. Pour la voie product builder en alternance : [product builder en alternance](/product-builder-alternance). Pour une reconversion en milieu de carrière : [se reconvertir dans le numérique à 40 ans](/reconversion-numerique-40-ans).`,
    parcours: [
      {
        slug: "formation-ia-cpf-2026",
        why: "Les règles du CPF en 2026 et ce qu'il reste à payer.",
      },
      {
        slug: "formation-ia-demandeur-emploi-france-travail",
        why: "CPF, AIF, POEC : se former en cherchant un emploi.",
      },
      {
        slug: "product-builder-alternance",
        why: "Devenir product builder en alternance : âge, contrats, salaire.",
      },
    ],
    faq: `### Peut-on financer une formation IA avec le CPF ?
Oui, si la formation mène à une certification enregistrée au RNCP ou au répertoire spécifique (RS). Depuis le 2 avril 2026, 150 € restent à votre charge, sauf exceptions, et depuis le 26 février 2026 le CPF plafonne à 1 500 € les formations menant à une certification RS.

### Qui ne paie pas les 150 € de reste à charge du CPF ?
Les demandeurs d'emploi, et les salariés dont l'employeur cofinance la formation, notamment. La liste complète des exonérations est sur Service-Public.fr et dans notre guide du CPF en 2026.

### Le CPF suffit-il pour une formation de 6 990 € ?
Rarement seul. Le CPF se recharge de 500 € par an, dans la limite de 5 000 € pour la plupart des salariés. Le complément peut venir de l'employeur, de France Travail pour un demandeur d'emploi, ou d'un paiement échelonné.

### Peut-on se former à l'IA gratuitement ?
Oui pour découvrir : de nombreux cours en ligne gratuits existent, comme ceux de n8n, avec un certificat de réussite. Ils ne mènent pas à une certification reconnue par l'État et ne remplacent pas une formation sur projet.

### Quelle différence entre une certification RNCP et RS ?
Une certification RNCP atteste d'un métier complet et d'un niveau, comme le titre Product Builder de niveau 6. Une certification RS atteste d'une compétence précise. Pour le CPF, la différence compte en 2026 : les certifications RS sont plafonnées à 1 500 €.`,
    sources: `- Service-Public.fr, « Compte personnel de formation : participation forfaitaire » et « Projet de transition professionnelle », consultés en novembre 2026
- Le Guide Formation IA, « Formation IA et CPF en 2026 » (sources officielles détaillées dans l'article)
- Service-Public.fr, contrat d'apprentissage et contrat de professionnalisation, consultés en novembre 2026
- École Cube, pages des formations Product Builder, Growth Marketing et IA générative, consultées le 07/12/2026`,
    updated: "2026-12-07",
  },
};

export function categoryGuide(slug: string): CategoryGuide | undefined {
  return CATEGORY_GUIDES[slug];
}

/** Slugs that a rubrique claims in its reading order, so an article shows in one rubrique only. */
export function rubriqueOfArticle(slug: string): string | undefined {
  return Object.entries(CATEGORY_GUIDES).find(([, g]) =>
    g.parcours.some((p) => p.slug === slug),
  )?.[0];
}

/** Longest reading order: past this, new guides go under « Les autres guides de la rubrique ». */
export const PARCOURS_MAX = 9;

type Listed = {
  slug: string;
  publishedAt?: string | null;
  metaDescription?: string;
  excerpt?: string;
};

/** First sentence of the article's description, for a guide without a hand-written reason. */
function autoWhy(a: Listed) {
  const text = (a.metaDescription || a.excerpt || "").trim();
  return text.match(/^.+?[.!?…](?=\s|$)/s)?.[0] ?? text;
}

/**
 * Published guides of a rubrique (`published` holds that rubrique only) in reading order, with the
 * reason to read each one: the hand-ordered ones, then the others from oldest to newest, so a new
 * guide joins at the end without moving the rest, up to PARCOURS_MAX.
 */
export function orderedParcours<T extends Listed>(
  categorySlug: string,
  published: T[],
): { why: string; article: T }[] {
  const bySlug = new Map(published.map((a) => [a.slug, a]));
  const guide = CATEGORY_GUIDES[categorySlug];
  if (!guide) return [];
  const chosen = guide.parcours.flatMap((p) => {
    const article = bySlug.get(p.slug);
    return article ? [{ why: p.why, article }] : [];
  });
  const listed = new Set(guide.parcours.map((p) => p.slug));
  const added = published
    .filter((a) => !listed.has(a.slug))
    .sort((a, b) => (a.publishedAt || "9999").localeCompare(b.publishedAt || "9999"))
    .slice(0, Math.max(0, PARCOURS_MAX - chosen.length))
    .map((article) => ({ why: autoWhy(article), article }));
  return [...chosen, ...added];
}

/** Where a guide stands in its rubrique's reading order, and the guide to read next. `published`: that rubrique only. */
export function parcoursPosition<T extends Listed>(
  categorySlug: string | null,
  slug: string,
  published: T[],
): { position: number; total: number; next: T | null } | null {
  if (!categorySlug) return null;
  const list = orderedParcours(categorySlug, published);
  const i = list.findIndex((p) => p.article.slug === slug);
  if (i < 0) return null;
  return { position: i + 1, total: list.length, next: list[i + 1]?.article ?? null };
}
