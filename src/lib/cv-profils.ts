/**
 * Les profils de CV — une version par type d'offre, jamais par entreprise.
 *
 * Le problème réglé (23/09/2026) : des offres aux stacks différentes, un seul
 * CV. Une « version .NET » avait été envoyée qui n'était que le CV général sous
 * un autre nom de fichier. Chaque profil est une page statique complète,
 * générée au build par src/pages/cv/[...profil].astro :
 *
 *   /cv              le CV général — indexé, lié depuis la navigation
 *   /cv/<slug>       une variante — `noindex`, hors sitemap, liée de nulle part :
 *                    elle n'existe que pour le lien envoyé avec une candidature
 *
 * LA règle : un profil choisit et ordonne, il n'écrit jamais un fait. Les
 * dates, intitulés, employeurs, chiffres et le texte de chaque point vivent
 * dans src/lib/parcours.ts, et ce type n'a AUCUN champ pour les modifier. La
 * seule prose propre à un profil est son accroche.
 *
 * Contrôles exécutés à chaque build par `resoudreProfil()` — une erreur arrête
 * le build (`astro build` ne vérifie pas les types, d'où ces contrôles-ci) :
 *  - tout identifiant cité (point, projet, compétence) existe ;
 *  - toute techno de l'en-tête existe dans stack.ts ET se lit en toutes
 *    lettres dans un point affiché par CETTE version : pas de techno en
 *    vitrine sans preuve sur la même page ;
 *  - l'accroche ne contient pas d'autre balise que <strong> ;
 *  - quatre profils au plus. Au-delà, chaque variante devient une dette
 *    éditoriale de plus à tenir juste (invariant n°5).
 *
 * ⚠️ Ce dépôt est public (c'est le profil GitHub) : ce fichier aussi. Aucun
 * nom d'entreprise visée, aucune note de stratégie de candidature ici — une
 * URL non indexée n'est pas une URL privée.
 *
 * Mode d'emploi complet : docs/12-cv-par-profil.md.
 */
import { EXPERIENCES, PROJETS, type Etape, type Point, type Projet } from './parcours';
import { STACK, nomsTechnos, type Techno } from './stack';

export interface ProfilCV {
  /** Segment d'URL : /cv/<slug>. Absent = le CV général, servi sur /cv. */
  slug?: string;
  /** Intitulé sous le nom. */
  role: string;
  /**
   * La ligne de stack sous l'intitulé. Chaque sous-liste est jointe par « / »,
   * les sous-listes par « · ». Elle n'est reprise nulle part en surbrillance :
   * le surlignage a été retiré le 24/09/2026, il donnait à lire une hiérarchie
   * de compétences plutôt qu'une liste à plat.
   */
  enTete: string[][];
  /**
   * L'accroche : seule prose propre au profil. Seule balise admise : <strong>,
   * inutilisée depuis le 24/09/2026 (même raison que le surlignage de la stack).
   */
  accroche: string;
  /** Les projets passent avant l'expérience salariée. */
  projetsEnPremier?: boolean;
  /** Points remontés en tête de LEUR expérience ou projet, dans cet ordre. */
  prioritaires?: string[];
  /** Points retirés de cette version — pertinence, ou tenue sur une page. */
  masques?: string[];
  /** Ordre des projets (identifiants de PROJETS). Absent = ordre naturel. */
  projets?: string[];
  /**
   * Les compétences de cette version : quelques lignes, chaque nom tiré de
   * stack.ts. Un profil choisit et ordonne, il n'ajoute jamais une techno (le
   * build s'arrête sur un nom inconnu). Depuis le 30/11/2026 le CV tient sur
   * une page : la liste complète vit sur le site, pas sur la feuille.
   */
  competences: { titre: string; technos: string[] }[];
  /** <title> de la page — repris par l'aperçu de lien. */
  titre: string;
  description: string;
  /**
   * Nom de fichier proposé par « Enregistrer au format PDF », posé par
   * public/js/cv.js le temps de l'impression. ASCII, sans espace : Chrome
   * remplace tout le reste par des tirets bas.
   */
  nomImpression: string;
}

/** Compétences communes aux versions orientées Java. */
const COMPETENCES_JAVA: ProfilCV['competences'] = [
  {
    titre: 'Back-end',
    technos: ['Java', 'Spring Boot', 'API REST', 'Microservices', 'Kafka', 'SQL', 'PostgreSQL'],
  },
  { titre: 'Front-end', technos: ['Angular', 'React', 'TypeScript'] },
  {
    titre: 'Tests et livraison',
    technos: ['JUnit', 'Mockito', 'Docker', 'GitHub Actions', 'Jenkins', 'GitLab', 'Linux', 'AWS'],
  },
  { titre: 'Méthodes', technos: ['SAFe', 'Scrum', 'PI planning', 'Revues de code'] },
];

/**
 * Points écartés des versions orientées Java : le détail d'un projet que sa
 * ligne de résumé couvre déjà. Le CV tient sur une page (30/11/2026) ; le
 * détail reste à un clic, sur les réalisations liées.
 */
const MASQUES_JAVA = [
  'ft-pilotage',
  'infraone-logiciels-metier',
  'mibeko-stack',
  'mibeko-ingestion',
  'mibeko-recherche',
  'mibeko-production',
  'mibeko-livraison-web',
  'mibeko-livraison-mobile',
  'mibeko-tests',
  'mibeko-ia-agentique',
  'mibeko-organisation',
  'mibeko-mesure',
  'grenaille-solution',
  'grenaille-stack',
  'grenaille-client',
  'ttp-solution',
];

export const PROFILS: ProfilCV[] = [
  {
    // Le CV général, public sur /cv.
    role: 'Développeur fullstack',
    enTete: [['Java', 'Spring Boot'], ['Angular'], ['React', 'TypeScript'], ['Docker']],
    accroche:
      '5 ans en entreprise, dont 3 chez Capgemini en alternance, surtout en Java / Spring Boot pour le secteur public. Résultat marquant&nbsp;: un cycle de collecte ramené d’environ 10 jours à 48 heures pour plus de 400 collaborateurs. J’ai aussi créé Mibeko, un produit juridique en ligne sur le web, iOS et Android.',
    masques: MASQUES_JAVA,
    projets: ['mibeko', 'trouve-ton-profil', 'la-grenaille'],
    competences: COMPETENCES_JAVA,
    titre: 'CV de Bénaja Bendo-Matondo, développeur fullstack',
    description: `CV de Bénaja Bendo-Matondo, développeur fullstack : 5 ans en entreprise, dont 3 chez Capgemini. Java / Spring Boot, Angular, React / TypeScript, Docker.`,
    nomImpression: 'CV-Benaja-Bendo-Matondo-Developpeur-Fullstack',
  },
  {
    slug: 'java-spring',
    role: 'Développeur fullstack, spécialisé Java / Spring Boot',
    enTete: [['Java', 'Spring Boot'], ['API REST'], ['PostgreSQL'], ['JUnit'], ['Docker']],
    accroche:
      '5 ans en entreprise, dont 3 chez Capgemini en alternance, surtout en Java / Spring Boot&nbsp;: microservices pour les finances publiques (AIFE), puis refonte d’un service de collecte pour France Travail, passé d’environ 10 jours à 48 heures pour plus de 400 collaborateurs. J’ai aussi créé Mibeko, un produit juridique en ligne.',
    masques: MASQUES_JAVA,
    projets: ['mibeko', 'trouve-ton-profil', 'la-grenaille'],
    competences: COMPETENCES_JAVA,
    titre: 'CV de Bénaja Bendo-Matondo, développeur fullstack Java / Spring Boot',
    description: `CV de Bénaja Bendo-Matondo, développeur fullstack : 5 ans en entreprise, dont près de 3 en Java / Spring Boot chez Capgemini. API REST, PostgreSQL, JUnit, Docker.`,
    nomImpression: 'CV-Benaja-Bendo-Matondo-Developpeur-Java-Spring-Boot',
  },
  {
    slug: 'devops',
    role: 'Développeur fullstack, orienté DevOps',
    enTete: [['Docker'], ['GitHub Actions'], ['Ansible'], ['Java', 'Spring Boot'], ['Python', 'FastAPI'], ['React']],
    accroche:
      '5 ans en entreprise, dont 3 chez Capgemini en alternance. Sur Mibeko, que j’ai créé, je gère les tests, les images Docker, la mise en ligne automatique et les serveurs. Chez Capgemini, un service refondu en Java / Spring Boot a ramené un cycle de collecte d’environ 10 jours à 48 heures.',
    // Mibeko est la preuve de ce profil : c'est là que toute la chaîne de
    // livraison se lit, dépôts publics à l'appui.
    projetsEnPremier: true,
    projets: ['mibeko', 'la-grenaille', 'trouve-ton-profil'],
    masques: [
      'ft-pilotage',
      'ft-decisionnel',
      'infraone-logiciels-metier',
      'infraone-nyota',
      // La ligne « technique » dit la stack en plus court ; le détail des
      // tests reste dans les compétences et sur la réalisation.
      'mibeko-stack',
      'mibeko-tests',
      'mibeko-ingestion',
      'mibeko-recherche',
      'mibeko-production',
      'mibeko-livraison-mobile',
      'mibeko-ia-agentique',
      'mibeko-organisation',
      'mibeko-mesure',
      'grenaille-resume',
      'grenaille-solution',
      'grenaille-client',
      'ttp-solution',
    ],
    competences: [
      {
        titre: 'Livraison',
        technos: ['Docker', 'GitHub Actions', 'Jenkins', 'GitLab', 'Ansible', 'Traefik', 'Linux', 'AWS'],
      },
      { titre: 'Back-end', technos: ['Java', 'Spring Boot', 'Python', 'FastAPI', 'PostgreSQL', 'Kafka'] },
      { titre: 'Front-end', technos: ['React', 'TypeScript', 'Angular'] },
      { titre: 'Tests', technos: ['JUnit', 'Mockito', 'Pest', 'Vitest', 'pytest'] },
    ],
    titre: 'CV de Bénaja Bendo-Matondo, développeur fullstack orienté DevOps',
    description: `CV de Bénaja Bendo-Matondo, développeur fullstack orienté DevOps : CI/CD GitHub Actions, Docker, Ansible, tests automatisés. 5 ans en entreprise.`,
    nomImpression: 'CV-Benaja-Bendo-Matondo-Developpeur-Fullstack-DevOps',
  },
  {
    // Ajouté le 11/10/2026 : les offres « fullstack Java / Angular » sont
    // nombreuses, et la version Java masquait le seul point récent en
    // Angular. C'est la version « une page » validée le 30/11/2026.
    slug: 'java-angular',
    role: 'Développeur fullstack Java / Spring Boot et Angular',
    enTete: [['Java', 'Spring Boot'], ['Angular', 'TypeScript'], ['API REST'], ['Docker']],
    accroche:
      '5 ans en entreprise, dont 3 chez Capgemini en alternance, surtout en Java / Spring Boot pour le secteur public. Résultat marquant&nbsp;: un cycle de collecte ramené d’environ 10 jours à 48 heures pour plus de 400 collaborateurs. J’ai aussi créé Mibeko, un produit juridique en ligne sur le web, iOS et Android.',
    projets: ['mibeko', 'trouve-ton-profil', 'la-grenaille'],
    masques: MASQUES_JAVA,
    competences: COMPETENCES_JAVA,
    titre: 'CV de Bénaja Bendo-Matondo, développeur fullstack Java / Angular',
    description: `CV de Bénaja Bendo-Matondo, développeur fullstack : 5 ans en entreprise, dont 3 chez Capgemini. Java / Spring Boot, Angular / TypeScript, API REST, Docker.`,
    nomImpression: 'CV-Benaja-Bendo-Matondo-Developpeur-Fullstack-Java-Angular',
  },
];

/** Au-delà, chaque variante de plus est une page de plus à tenir juste. */
const MAX_PROFILS = 4;

/** Un CV prêt à rendre : faits filtrés et ordonnés selon le profil. */
export interface CVResolu {
  profil: ProfilCV;
  experiences: Etape[];
  projets: Projet[];
  competences: { titre: string; technos: Techno[] }[];
  /** La ligne d'en-tête, prête à afficher. */
  ligneEnTete: string;
}

function echec(profil: ProfilCV, message: string): never {
  throw new Error(`[cv-profils] Profil « ${profil.slug ?? 'général'} » : ${message}`);
}

/** Remonte les points prioritaires, retire les masqués, garde l'ordre naturel pour le reste. */
function trierPoints(points: Point[], prioritaires: string[], masques: string[]): Point[] {
  const rang = (id: string) => {
    const i = prioritaires.indexOf(id);
    return i === -1 ? prioritaires.length : i;
  };
  return points.filter((p) => !masques.includes(p.id)).sort((a, b) => rang(a.id) - rang(b.id));
}

function verifierEnsemble(): void {
  if (PROFILS.length > MAX_PROFILS) {
    throw new Error(
      `[cv-profils] ${PROFILS.length} profils déclarés pour ${MAX_PROFILS} au plus. Retirer un profil (et rediriger son URL vers /cv) avant d'en ajouter un.`,
    );
  }
  const generaux = PROFILS.filter((p) => p.slug === undefined);
  if (generaux.length !== 1) {
    throw new Error(`[cv-profils] Il faut exactement un profil sans slug (le CV général) ; trouvé : ${generaux.length}.`);
  }
  const slugs = PROFILS.flatMap((p) => (p.slug ? [p.slug] : []));
  for (const slug of slugs) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`[cv-profils] Slug « ${slug} » invalide : minuscules, chiffres et tirets seulement.`);
    }
  }
  if (new Set(slugs).size !== slugs.length) {
    throw new Error('[cv-profils] Deux profils partagent le même slug.');
  }
}

/**
 * Construit le CV d'un profil, après avoir vérifié tout ce qu'il cite.
 * Lève une erreur explicite — et donc arrête le build — au premier écart.
 */
export function resoudreProfil(profil: ProfilCV): CVResolu {
  verifierEnsemble();

  const tousLesPoints = [...EXPERIENCES, ...PROJETS].flatMap((e) => e.points ?? []);
  const idsPoints = new Set(tousLesPoints.map((p) => p.id));
  if (idsPoints.size !== tousLesPoints.length) {
    echec(profil, 'deux points de parcours.ts partagent le même identifiant.');
  }

  const prioritaires = profil.prioritaires ?? [];
  const masques = profil.masques ?? [];
  for (const id of [...prioritaires, ...masques]) {
    if (!idsPoints.has(id)) echec(profil, `le point « ${id} » n'existe pas dans parcours.ts.`);
  }
  for (const id of prioritaires) {
    if (masques.includes(id)) echec(profil, `le point « ${id} » est à la fois prioritaire et masqué.`);
  }

  const idsProjets = PROJETS.map((p) => p.id);
  const ordreProjets = profil.projets ?? idsProjets;
  for (const id of ordreProjets) {
    if (!idsProjets.includes(id)) echec(profil, `le projet « ${id} » n'existe pas dans parcours.ts.`);
  }

  const technosParNom = new Map(STACK.flatMap((g) => g.technos.map((t) => [t.nom, t] as const)));
  const competences = profil.competences.map((ligne) => ({
    titre: ligne.titre,
    technos: ligne.technos.map(
      (nom) => technosParNom.get(nom) ?? echec(profil, `la compétence « ${nom} » n'existe pas dans stack.ts.`),
    ),
  }));

  if (/<(?!\/?strong>)/.test(profil.accroche)) {
    echec(profil, 'l’accroche ne peut contenir que des balises <strong>.');
  }
  if (!/^[A-Za-z0-9-]+$/.test(profil.nomImpression)) {
    echec(profil, `nomImpression « ${profil.nomImpression} » : ASCII, chiffres et tirets seulement.`);
  }

  const experiences = EXPERIENCES.map((etape) => ({
    ...etape,
    points: trierPoints(etape.points ?? [], prioritaires, masques),
  }));
  const projets = ordreProjets
    .map((id) => PROJETS.find((p) => p.id === id)!)
    .map((projet) => ({ ...projet, points: trierPoints(projet.points, prioritaires, masques) }));

  // Pas de techno en vitrine sans preuve sur la même page : chaque nom de
  // l'en-tête doit exister dans stack.ts ET se lire dans un point affiché.
  const technos = nomsTechnos();
  const texteAffiche = [...experiences, ...projets]
    .flatMap((e) => e.points ?? [])
    .map((p) => p.texte)
    .join('\n');
  const cibles = profil.enTete.flat();
  for (const nom of cibles) {
    if (!technos.has(nom)) echec(profil, `la techno « ${nom} » de l'en-tête n'existe pas dans stack.ts.`);
    if (!texteAffiche.includes(nom)) {
      echec(
        profil,
        `la techno « ${nom} » est annoncée dans l'en-tête mais n'apparaît dans aucun point affiché par ce profil. Ajouter le fait dans parcours.ts, démasquer le point qui la porte, ou la retirer de l'en-tête.`,
      );
    }
  }

  return {
    profil,
    experiences,
    projets,
    competences,
    ligneEnTete: profil.enTete.map((segment) => segment.join(' / ')).join(' · '),
  };
}
