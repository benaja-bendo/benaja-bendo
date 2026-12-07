# benaja-bendo.fr — instructions projet

Site personnel de Bénaja Bendo-Matondo. **Astro 7, 100 % statique, JavaScript vanilla et externe.**
Le site est une **mémoire professionnelle publique** : il documente ce que Bénaja
construit, les décisions prises et les apprentissages à retrouver. Il doit aussi permettre
à un pair, un recruteur ou un client de comprendre rapidement son travail, sans réduire
le site à un CV en ligne. Disponibilité CDI : **dès maintenant** depuis le 28/09/2026,
une seule phrase dans `DISPONIBILITE.texte` (fait à réviser à la signature, pas raison
d'être du site). Chantier de contenu en cours : [docs/13](docs/13-refonte-contenu.md).

## Commandes

```bash
npm run dev      # serveur de dev (port 4321)
npm run build    # build statique -> dist/
npm run preview  # sert dist/ (à privilégier pour vérifier : le dev inline des styles)
npm run check    # astro check (types)
npm test         # régressions des scripts + invariants de dist/ (après build)
npm run cv:pdf   # build + un PDF par version du CV dans output/pdf/ (Chrome local, 1 page chacun)
```

## Avant de coder : lire le bon document

| Question | Document |
| --- | --- |
| Pourquoi ce site existe, ce qu'il doit prouver | `docs/02` *(local, hors dépôt)* |
| Comment on écrit (ton, mots bannis) | `docs/02` *(local)* §4 |
| **Le site comme outil de recherche d'emploi** (preuves, CV, stack) | [docs/10-audit-recherche-emploi.md](docs/10-audit-recherche-emploi.md) |
| **Les versions du CV** (profils, contrôles, export PDF, ajouter un profil) | [docs/12-cv-par-profil.md](docs/12-cv-par-profil.md) |
| **La refonte du contenu** (ton, voix de Bénaja, disponibilité, fusion études / réalisations) | [docs/13-refonte-contenu.md](docs/13-refonte-contenu.md) |
| Le premier article (plan, faits vérifiés, brouillon à remplir) | [docs/14-guide-article-mibeko-sources.md](docs/14-guide-article-mibeko-sources.md) |
| **Design : tokens, composants, règles** | [docs/05-design-system-papier-pixels.md](docs/05-design-system-papier-pixels.md) |
| Ce qui reste à faire / à mettre à jour | [docs/06-chantiers-futurs.md](docs/06-chantiers-futurs.md) |
| **Contenu : quoi écrire, dans quel ordre, quand ouvrir une rubrique** | [docs/08-plan-contenu.md](docs/08-plan-contenu.md) |

Ce qui a servi et ne sert plus vit dans [docs/archives/](docs/archives/README.md) —
la proposition de refonte (exécutée), le design system « Console » (jamais retenu)
et l'audit Codex (traité). Rien n'y fait autorité : en cas de contradiction avec
un document de `docs/`, c'est `docs/` qui gagne.

## Invariants — ne pas casser sans le dire explicitement

1. **CSP stricte.** `style-src 'self'` et `script-src 'self'`, sans `unsafe-inline` ni hash.
   Concrètement : **aucun `<style>` ni attribut `style=` dans le HTML produit**.
   Vérification obligatoire après tout changement de rendu — **toutes les pages**, pas
   seulement l'accueil :
   ```bash
   npm run build && grep -rlE '<style[ >]|<[a-zA-Z][^>]* style="' dist --include='*.html'
   ```
   Elle ne doit **rien** afficher. Le motif exige un contexte de balise ouvrante
   (`<style` suivi d'une espace ou de `>`, ou `style="` à l'intérieur d'un `<tag …>`)
   parce que la version naïve `grep -c 'style="'` signalait la note qui documente
   justement cette commande : le motif y apparaît, échappé, dans un bloc de code.
   Conséquences directes :
   - **ne pas activer l'API Fonts d'Astro** (`fonts: []` + `<Font/>`), son composant
     injecte `<style set:html>`. Voir le commentaire dans `astro.config.mjs`.
     IBM Plex est donc auto-hébergée **à la main** : fichiers dans `public/fonts/`,
     `@font-face` écrit en tête de `global.css` ;
   - **ne pas réactiver la coloration syntaxique Markdown** (`markdown.syntaxHighlight`) :
     Shiki écrit ses couleurs en `style=` sur le `<pre>` et sur chaque `<span>`. Les
     blocs de code sont mis en forme par `.prose pre` dans `global.css`.
2. **Zéro requête tierce.** Pas de CDN, pas de Google Fonts, pas d'image externe, pas
   d'analytics à cookies. Tout est servi depuis le domaine.
3. **Le JavaScript est externe, et il dégrade proprement.** Il n'y a PAS de
   quota : si une fonctionnalité a besoin de script, elle en prend. La règle
   « le moins de JS possible » a été retirée le 14/08/2026 — elle avait servi à
   écarter le bouton d'impression du CV, c'est-à-dire à préférer une élégance
   technique au lecteur non technique qui vient chercher un CV. Restent trois
   contraintes, qui sont des faits et non des préférences :
   - **Jamais en ligne.** Pas de `<script>` avec du code, pas de `onclick=` :
     `script-src 'self'` les bloque. Le code va dans un fichier de `public/js/`.
   - **Chargé au bon endroit.** Un script propre à une page se déclare avec la
     prop `script` de `Base.astro` (chargée en `defer`), pour que les autres
     pages ne le paient pas. `public/js/theme.js` est l'exception : sur toutes
     les pages et **sans `defer`**, pour poser `data-theme` avant le premier
     rendu — avec `defer`, la page clignote.
   - **Jamais de commande morte.** Une interaction qui ne marche que par script
     reste masquée par le CSS tant que ce script n'a pas signalé qu'il est prêt
     (`data-theme-pret`, `data-cv-pret`), et un chemin de repli reste écrit quand
     il en existe un. Un bouton qui ne fait rien est pire que pas de bouton.

   Le colophon énumère ce qui est envoyé : le mettre à jour en ajoutant ou en
   retirant un fichier.
4. **Le design est un système, pas des styles à l'unité.** Toute couleur, tout rayon,
   toute ombre vient d'un token de `src/styles/global.css`. Pas de valeur en dur dans
   une page. Les ombres sont **dures** (0 flou) — c'est la signature, voir docs/05.
5. **Rien de public ne reste agonisant.** Un artefact est vivant ou supprimé, jamais
   périmé. C'est le point faible historique de ce projet (site 2022 laissé en ligne 4 ans).
6. **Le mouvement est du CSS, et il ne porte jamais d'information.** Ajouté le
   25/08/2026. *(Numéro 6 et non 3 : une quinzaine de commentaires du code et des
   docs citent les invariants par leur numéro — insérer au milieu les ferait tous
   mentir.)* `@view-transition` pour la navigation, `animation-timeline: view()`
   pour les apparitions au défilement : aucune bibliothèque, donc rien de neuf à
   autoriser dans la CSP. Trois règles à ne pas casser :
   - **L'état par défaut est l'état final.** Un navigateur qui ignore la règle
     affiche la page entière, tout de suite. Jamais d'`opacity: 0` en dur.
   - **`translate`, jamais `transform`,** pour les apparitions. Une animation en
     cours l'emporte sur les déclarations ordinaires : animer `transform`
     écraserait le soulèvement au survol des cartes.
   - **La plage s'arrête à `entry 100%`.** Une plage en `cover` laisse un élément
     visible mais non défilé — bas d'une page courte — figé à mi-animation, donc à
     moitié transparent.

   Tout est coupé sous `prefers-reduced-motion`, transitions de page comprises.
   La reconstitution de l'assistant Mibeko utilise un script local pour sa
   chorégraphie : exception limitée à cette démonstration, servie complète en
   HTML. Elle doit pouvoir être arrêtée, redevenir statique sans JavaScript et
   réagir aux changements de préférence système pendant la lecture.
   Détail complet : [docs/05](docs/05-design-system-papier-pixels.md) §5.

## Contenu : les règles qui priment sur tout

1. **Tout fait doit être vrai, précis et soutenable.** La preuve est proportionnée au
   type de contenu : lien public pour un projet public ; rôle et périmètre explicitement
   bornés pour une mission confidentielle ; source citée pour une ressource externe.
   Une opinion ou un retour d'expérience est présenté comme tel, pas déguisé en fait.
2. **Les faits restent cohérents entre le site, le CV, LinkedIn et GitHub ; la formulation
   peut changer selon le lecteur.** Ces surfaces ne doivent pas réciter le même texte.
3. **Ne jamais inventer** un chiffre, une techno, une date, un rôle ou un résultat. En cas
   de doute : demander, retirer le détail ou marquer explicitement l'incertitude.
4. **Une page doit être utile avant d'être complète.** Une note courte et datée peut être
   publiée si elle aide à retrouver ou comprendre quelque chose ; aucun rythme de
   publication n'est promis.
5. **Le confidentiel reste confidentiel.** Décrire son rôle, ses décisions et les
   enseignements ; ne publier ni données, ni code, ni architecture appartenant au client.
6. **Un français simple, sans tiret cadratin.** Demandé par Bénaja le 23/09/2026 :
   pas de « — » dans le texte publié (virgule, deux-points, parenthèses ou point à
   la place), des phrases courtes, et le jargon expliqué en quelques mots là où un
   lecteur non technique décroche (« tests d'intégration (plusieurs briques
   ensemble) »). Les mots-clés techniques restent : ils servent aussi aux
   recruteurs techniques et aux logiciels de tri. `npm test` refuse tout « — »
   dans dist/ ; les commentaires du code ne sont pas concernés.

## Structure

```
src/
  layouts/Base.astro     # <head>, CSP en <meta>, SEO/OG, skip-link
  components/            # SiteHeader, SiteFooter, Preuves, StackVisuelle, IconeTech…
  pages/                 # index, contact, parcours, colophon, 404, rss.xml.ts
                         # + cv/[...profil].astro (/cv et ses variantes, gabarit components/CV.astro)
                         # + realisations/, articles/ (index, [slug], taxonomies)
                         # /mibeko, /a-propos, /etudes/*, /experiences, /notes/* ne sont
                         # que des redirections (astro.config.mjs ET firebase.json)
  content/{realisations,notes}/   # collections, schéma Zod dans content.config.ts
                                  # (`notes` = la rubrique Articles, /articles)
  assets/illustrations/  # SVG éditoriaux, inlinés par <Illustration/> (jamais dans public/)
  lib/                   # contenu.ts (accès + navigation + voisinage), stack.ts, parcours.ts,
                         # cv-profils.ts (versions du CV : sélection et ordre, jamais de fait),
                         # icones-tech.ts (GÉNÉRÉ — voir scripts/generer-icones.mjs)
  styles/global.css      # LE design system — @font-face, tokens, composants, mouvement, impression
scripts/generer-icones.mjs # régénère les tracés de logos depuis simple-icons (CC0)
scripts/exporter-cv.mjs  # `npm run cv:pdf` — PDF de chaque version, jamais déployés
public/fonts/            # IBM Plex auto-hébergée (OFL 1.1, licence incluse)
firebase.json            # déploiement Firebase Hosting, en-têtes et cache
.firebaserc               # alias local du projet Firebase benaja-bendo
public/_headers          # copie portable des en-têtes (Cloudflare/Netlify)
deploy/                  # ancienne solution Apache, conservée comme retour arrière
.agents/skills/           # compétences Firebase officielles installées par la CLI
```

## Décisions actées (13/08/2026) — ne pas les rouvrir sans raison

Astro **conservé** · le site vit **dans ce dépôt, sur `main`** · typographie **IBM Plex
auto-hébergée** · contenu : **réalisations + études de cas + notes** (une note utile et
publiable suffit à ouvrir la rubrique ; les articles restent un format, pas une obligation) ·
hébergement **Firebase Hosting, plan Spark, statique uniquement**. Voir
[docs/07](docs/07-deploiement-firebase.md). Ne pas activer Firestore, Authentication,
Functions ou App Hosting sans un besoin fonctionnel explicite.
Argumentaire complet : [docs/06](docs/06-chantiers-futurs.md).

## Décisions actées (14/08/2026) — chantier « recherche d'emploi »

Audit et raisonnement complets : [docs/10](docs/10-audit-recherche-emploi.md).

- **Le CV est une page, pas un PDF.** `/cv` est la seule surface ; l'export passe
  par `@media print` + `@page` (A4, thème clair forcé, décor retiré) et
  `Cmd/Ctrl + P`. Un PDF déposé quelque part se périme sans prévenir — c'est
  l'invariant n°5. Le bouton « Imprimer » utilise depuis le 14/08/2026 un script
  externe propre au CV ; le raccourci reste disponible sans JavaScript.
- **Les logos de technos sont vendorisés et monochromes.** Tracés générés depuis
  `simple-icons` (CC0) puis le paquet retiré ; rendus en `currentColor`, jamais
  en couleur de marque — sinon il faudrait un `style=` par puce (CSP) et vingt
  couleurs hors tokens (invariant n°4). Sans icône libre : un monogramme, jamais
  un logo approximatif.
- **Un lien de preuve est vérifié avant d'être publié.** Les `preuves:` du
  frontmatter portent l'URL *et* ce qu'elle démontre. Un lien mort transforme un
  argument en négligence visible — la commande de contrôle est dans docs/10.

## Décisions actées (25/08/2026) — chantier « mouvement & accès »

- **La fin d'un contenu ouvre, elle ne ferme pas.** Étude, fiche et note se
  terminaient toutes sur un unique « ← Tout voir ». Le composant `Suite.astro` et
  `voisinage()` (lib/contenu.ts) donnent voisin précédent, voisin suivant et
  l'invitation. L'ordre des voisins est **celui de la collection**, jamais un
  ordre inventé dans le gabarit : « suivant » doit dire la même chose ici et
  dans l'index.
- **Les taxonomies sont une entrée, pas une sortie.** Le rail de filtres passe en
  tête de `/realisations` et `/notes`. On cherche par « Spring Boot », pas en
  descendant une liste.
- **Une seule dépendance ajoutée : `@astrojs/markdown-remark`.** Elle fournit
  `rehypeHeadingIds`, exécuté AVANT le plugin d'ancres — sans cela le plugin ne
  voit aucun `id`. Depuis le 28/08/2026, elle fournit aussi le processeur
  `unified()` explicite, sans passer par les options Markdown dépréciées.
  Mettre ce paquet à jour **avec Astro** et vérifier les ancres du build : les
  versions correctives des deux paquets ne portent pas forcément le même numéro.
- **Un seul visage sur tout le site, et il est sur la 404.** Voir
  [docs/05](docs/05-design-system-papier-pixels.md) §7 pour la règle et le
  tableau des illustrations en place.

## Décisions actées (23/09/2026) — le CV par profil

Mécanisme complet : [docs/12](docs/12-cv-par-profil.md).

- **Une version par profil technique, jamais par entreprise.** `/cv` (général,
  indexé, dans la navigation), `/cv/java-spring`, `/cv/devops` : `noindex`,
  hors sitemap, liées de nulle part. Quatre profils au plus.
- **Un profil choisit et ordonne, il n'écrit jamais un fait.** Les faits vivent
  dans `src/lib/parcours.ts` (points à `id` stable) ; `src/lib/cv-profils.ts`
  n'a aucun champ pour une date, un intitulé ou un chiffre. Le build s'arrête
  si une techno de l'en-tête n'apparaît dans aucun point affiché.
- **C# / .NET est une expérience réelle, pas une spécialité mise en avant** :
  cité dans les expériences Congo et dans la stack, jamais dans un en-tête ni
  en `cle`. À rouvrir seulement si Bénaja le demande.
- **Les PDF sortent de `npm run cv:pdf`**, dans `output/pdf/`, jamais déployés :
  la décision « le CV est une page » tient.

## Vérification avant de rendre la main

- [ ] `npm run build` passe
- [ ] `npm test` passe après le build (scripts, CSP, liens et ancres)
- [ ] **aucune espace avalée** : Astro supprime le saut de ligne entre un texte et une
      balise en ligne adjacente (`… il est\n<a>lien</a>` rend `il estlien`). Ne jamais
      couper la ligne entre un mot et le `<a>`, `<mark>`, `<strong>` ou `<code>` qui
      le suit — vérifier dans `dist/` en cas de doute
- [ ] `grep -c '<style\|style="' dist/index.html` renvoie 0
- [ ] **aucune espace avalée** sur TOUT le build, pas seulement la page touchée —
      la commande de contrôle, qui exclut les ancres de titres (elles collent au
      titre volontairement) :
      ```bash
      grep -rhoE '.{40}[a-zA-ZÀ-ÿ](&nbsp;[:;!?])?<(a|mark|strong|code|em|time)[ >].{35}' dist --include='*.html' | grep -v 'ancre-titre'
      ```
- [ ] `npm run preview` puis rendu contrôlé en **clair ET sombre**, **mobile ET desktop**
- [ ] zéro erreur console
- [ ] cibles tactiles ≥ 44px, navigation clavier, contrastes AA

## Git

Branche par défaut : `main`. **Ne jamais pousser sans demande explicite** — ce dépôt
est aussi le dépôt de profil GitHub (son README s'affiche sur la page de profil), un
push a donc un effet public immédiat. Voir docs/06 §« Le sort de ce dépôt ».
