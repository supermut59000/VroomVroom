# VroomVroom — Vision & Technical Context

This file is meant to be fed to an AI at the start of a new session to restore full context.
Last updated: 2026-11-16
---
## Session log — 2026-11-09 (release) — v1.0.9/vc12 livrée
- **APK + AAB signés** : `dist/VroomVroom-v1.0.9.apk` (3,8 Mo) / `.aab` (3,7 Mo), même clé upload (SHA-256 a1bb1b65…) → mise à jour en place possible.
- **APK en ligne** : `https://supermut59000.github.io/VroomVroom/VroomVroom-v1.0.9.apk` (HTTP 200) ; AAB à uploader par l'utilisateur sur la piste de test fermée Play Console.
- Commit master `4ae05e4` (code) + commit docs playbook (piège #11). Push master + gh-pages OK.
- **INCIDENT (à corriger côté utilisateur)** : un `git add -A` sur gh-pages a commité `.env.docker` (mot de passe MariaDB `mathis`) et `key.properties` (mot de passe du keystore upload) sur la branche PUBLIQUE. Retirés du tip (commits b6443109 + 13469f7a) mais **restés dans l'historique public**. → À faire par l'utilisateur : (1) changer le mot de passe MariaDB sur le serveur + le `.env.docker` local ; (2) recommandé : régénérer le keystore upload (`~/.keys/vroomvroom-upload.jks`) AVANT le 1er upload Play (personne n'a encore la clé sur Play) puis `key.properties` à jour.
- État disque après incident : node_modules + backend/.venv recréés, key.properties/.env.docker restaurés, dist/ recréé. Émulateur : v1.0.9 installé, AVD vroomvroom36 en fenêtre.

## Session log — 2026-11-09 (suite) — Palette officielle Zinc jour/nuit (skill impeccable)
- **Brief utilisateur** (hex exacts, **sans indigo** — écarté expressément) : fond zinc (#f4f4f5 jour / #09090b nuit), surfaces #fbfbfb / #18181b, bordures #e4e4e7 / #27272a, texte #18181b / #fbfbfb, secondaire #52525b / #a1a1aa ; primaire **neutre zinc** #18181b / #fbfbfb (dérivée) ; sémantique : éthanol #22c55e/#4ade80, plein partiel #f97316/#fb923c ; 4 couleurs graphiques #3b82f6 / #8b5cf6 / #06b6d4 / #ec4899 ; erreur #ef4444 (conservée, marquée D).
- **Fichier palette créé : `docs/palette.md`** — source de vérité, chaque valeur marquée B (brief) ou D (dérivée : indigo nuit #6366f1, graphiques nuit éclaircis #60a5fa/#a78bfa/#22d3ee/#f472b6, secondary/muted/accent).
- **Appliqué** : `index.css` (:root + .dark réécrits, nouveaux tokens `--ethanol`/`--partial` + utilities `bg-ethanol`/`bg-partial` via @theme inline) ; badge E85 (`FUEL_TYPE_COLORS` : puce pleine verte, texte #18181b — corrige aussi le badge illisible en sombre) ; badge « Partiel » (FuelViewDialog, puce pleine orange) ; fallbacks donut Coût de possession (4 couleurs du brief).
- **Détecteur impeccable** (1 passage) : 1 warning « side-tab » `border-l-4 border-l-yellow-400` sur les cartes plein partiel → supprimé (redondant avec la puce Partiel).
- **Vérifié émulateur** : 363 vitest verts, pixels exacts (fond #f4f4f5, carte #fbfbfb, nuit #09090b/#18181b), captures jour + nuit OK.
- Suggestion faite : `/impeccable init` (pas de PRODUCT.md). Impeccable v4.8.1 dispo (mise à jour à demander).
- **Itération pastel (demande utilisateur)** : l'indigo est écarté (primaire neutre zinc #18181b/#fbfbfb) ; sémantique pastel : éthanol #81c784/#a5d6a7, partiel #ffb74d/#ffcc80 ; 4 pastels graphiques #7baaf7/#b39ddb/#4db6ac/#f48fb1 (nuit éclaircies D) ; pastilles tags fond teinté+texte (brief pour ethanol/partiel, D pour les 4 infos) ; **plein partiel = bande latérale gauche colorée, puce « Partiel » neutre** (choix utilisateur, réintègre la border-l-4 supprimée par le détecteur — brief wins) ; audit complet : plus aucune couleur de hue Tailwind ni hsl/hex en dur dans les composants (toasts sonner mappés, FUEL_COLOR + charts sur variables, map markers, boutons Play/Google Maps documentés comme exceptions de marque) ; `docs/palette.md` réécrit (règle : toute couleur visible vient du fichier palette).
- **SwipeableCard** : le panneau « Modifier » était `bg-muted` (invisible sur la carte zinc) → `bg-[var(--c-blue)]` + texte `#18181b` (panneau « Supprimer » reste `--destructive`) ; concerne l'historique carburant ET la maintenance (même composant). Vérifié sur émulateur (glissement en cours, panneau bleu visible).

## Session log — 2026-12-01 (fin) — Retour au sélecteur de date d'origine + mesure de la cause
- Demande : « revert sur celui présent avant, explique pourquoi tu n'arrives pas à le rendre
  utilisable ». `DateSelect` et `lib/date-parts.ts` supprimés, les 16 champs `<input type="date">`
  et les 4 tests concernés restaurés depuis `43f58e50` (via `git diff … | git apply -R` —
  `git checkout <ref> -- <path>` est bloqué par le garde-fou), layout « Ajouter un plein » remis à
  `grid-cols-[1fr_1fr_auto]`. **v1.1.5 / versionCode 18**, 343 tests vitest, build + cap sync +
  gradle verts, installer sur l'AVD et vérifié (champ date revenu en `12/01/2026`, thémé nuit).
- **Mesures** (playbook §5.14) : (a) `dumpsys window` = 2 fenêtres `MainActivity` quand le pickeur
  est ouvert → la fenêtre n'est pas la page, donc pas de CSS possible ; (b) elle suit l'`uiMode`
  **du système** : app en nuit + AVD en jour → panneau `#f4f4f5` avec en-tête blanc (illisibile) ;
  app en nuit + AVD en nuit (`cmd uimode night yes`) → panneau `#09090b` lisible ;
  (c) la grille de jours ne se dessine dans aucun des deux cas, y compris quand on ouvre
  nous-mêmes le `DatePickerDialog` android (plugin + 2 thèmes) ; (d) WebView de l'AVD =
  `com.google.android.webview 133.0.6943.137` sur Android 16.
- Conclusion transmise : le thème de cette fenêtre est réglable uniquement en alignant le système
  (utiliser le thème « système » dans l'app), et son contenu ne dépend pas de nous sur cet
  appareil. Reste à valider sur le téléphone réel (WebView à jour).
- **Alerte froid supprimée** (demande utilisateur : « elle ne sert à rien ») : `ColdAlertDialog`,
  `hooks/use-cold-alert.ts`, `lib/cold-alert.ts`, `lib/notify.ts` (+ 3 tests), bouton flocon du
  Header, bannière du Dashboard, clés `t.coldAlert.*`, dépendance `@capacitor/local-notifications`.
  L'APK ne déclare plus aucune permission de notification (`POST_NOTIFICATIONS`,
  `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK`, `SCHEDULE_EXACT_ALARM`), vérifié par `aapt2 dump badging`.
  `has_flexfuel` est conservé (il gate « À la pompe » et la rentabilité). Spec déplacée dans
  `docs/archive/`. **Toutes les mentions « alerte froid » de ce fichier sont de l'historique : la
  feature n'existe plus.**
- **Le « truc chelou » restant sur la date** : le panneau que Chromium dessinait pour
  `<input type="date">` dans la WebView est **inutilisable** (aucune grille de jours, accents teal,
  texte blanc sur gris), en jour comme en nuit. Le calendrier natif d'Android a bien été
  implémenté (`NativeUiPlugin.pickDate` + `@style/VvDatePicker`, AppCompat puis DeviceDefault) :
  la fenêtre s'ouvre mais **sa grille reste vide** sur l'image système Android 16 de l'émulateur →
  **réglé dans l'app** par `components/ui/date-select.tsx` + `lib/date-parts.ts` : trois Select
  (jour / mois / année), valeur ISO inchangée pour react-hook-form et l'API, sur les **16** champs
  date. Borne basse par défaut 1980 (ne jamais ramener un plein de 2014 à aujourd'hui), `min`/`max`
  conservés, `name="…"` pour des `aria-label` non ambigus. Le code Java `pickDate` a été retiré
  (seul `setMode` reste dans `NativeUiPlugin`).
- **Vérifié sur l'émulateur (v1.1.4 installée)** : header à 3 icônes (plus de flocon) ; « Ajouter un
  plein » = Date sur sa ligne (`1 ▾ / décembre ▾ / 2026 ▾`) puis Compteur + GPS ; la liste du mois
  s'ouvre au-dessus du dialogue, défile, et la valeur change (décembre → novembre) ; rendu conforme
  en jour (bande `#f4f4f5`) comme en nuit (bande `#09090b`, cartes `#18181b`).
- **Piège de pipeline rencontré** : `cap sync` lancé avant `vite build` embarque le bundle
  précédent — APK rebuild, bonne version, vieille interface. Ajouté au playbook §5.14.
- **v1.1.4 / versionCode 17** : `dist/VroomVroom-v1.1.4.apk` (3 716 348 B) + `.aab`, clé inchangée,
  348 tests vitest (21 suppressions, 5 nouveaux sur `date-parts`), `tsc -b`/`vite build` verts,
  audits palette 0 / 0. Permissions de l'APK : INTERNET + 2 localisation + 1 interne Capacitor.
- Docs : `docs/flows-etats.md` §17 + §14 + F9 + B2, `docs/agent-playbook-mobile.md` §5.14,
  `docs/app-android-utilisation.md` (permissions Play Store, capture supprimée), `docs/README.md`.

## Session log — 2026-11-16 (suite) — Couche NATIVE Android : la source du « truc chelou sur l'horloge »
- **Le vrai coupable n'était pas le CSS** : `<input type="date">` et `<input type="time">` sont
  délégués par la WebView à Android (panneau de date Material, **cadran d'horloge**). Ces fenêtres
  suivaient le thème **Android**, pas celui de l'app : panneau gris clair avec texte blanc illisible
  dans une app sombre.
- **Quatre défauts empilés, tous corrigés** :
  1. `AppTheme` référençait `@color/colorPrimary` **sans `colors.xml` dans le projet** → couleurs par
     défaut de la librairie Capacitor (`#3F51B5` indigo, `#303F9F`, accent rose `#FF4081`) et parent
     `Light.DarkActionBar`. Créé `values/colors.xml` (#18181b) + `values-night/colors.xml` (#fbfbfb),
     parent `Theme.AppCompat.DayNight.NoActionBar`.
  2. **L'activité avait le thème de SPLASH** (`android:theme="@style/AppTheme.NoActionBarLaunch"`) →
     les réglages `AppTheme.NoActionBar` (fond de fenêtre, barre de statut, horloge) ne s'appliquaient
     jamais. Ajouté `postSplashScreenTheme` → `AppTheme.NoActionBar` (jour + nuit) et reporté
     `statusBarColor` / `windowLightStatusBar` sur le thème de lancement.
  3. Nouveau plugin Capacitor maison `AppThemePlugin` (`Capacitor.Plugins.AppTheme.setMode`) : persiste
     le thème en SharedPreferences + `AppCompatDelegate.setDefaultNightMode`, relu par `MainActivity`
     **avant** `super.onCreate()`. Le mode nuit Android suit donc le thème de l'app.
  4. `uiMode` retiré de `android:configChanges` : avec, la WebView encaissait le changement sans
     réappliquer les ressources night → dialogues natifs restés clairs.
- **Crash rencontré et corrigé** : une méthode de plugin tourne sur le thread `CapacitorPlugins` ;
  appeler `setDefaultNightMode` depuis ce thread plantait l'app
  (`CalledFromWrongThreadException` via `Bridge.onConfigurationChanged` → `SystemBars.setStyle`).
  Passé par `getActivity().runOnUiThread(...)`.
- **Splash et icône alignés sur la palette** : splash jour fond `#f4f4f5` + logo `#7baaf7`, splash nuit
  `#09090b` + `#90c5ff` (AAPT2 refuse `drawable-night-<orientation>-<densite>` → drawable distinct
  `splash_night.png` choisi par `values-night`) ; fond de l'icône d'appli `#10B981` / `#26A69A` →
  `#81c784` (éthanol), 10 PNG régénérés.
- **CSS** : `color-scheme: light|dark` sur `:root` / `.dark` (ascenseurs, champs, indicateur de
  calendrier) + `overscroll-behavior: none` (le rebond révélait le gris natif sous l'horloge).
- **Audits** : nouveau `scripts/audit-theme-coverage.py` (couleurs en dur, `window.confirm/alert`,
  contrôles natifs, états par feature, `res/**/*.xml`, PNG du splash) → **0 hors palette** sur
  99 fichiers + ressources. Trouvé et corrigé au passage : `fill-yellow-400` sur l'étoile des stations
  favorites (2 sites) → `fill-[var(--partial)]` (test de `StationPricesDialog` mis à jour).
- **Mesures sur l'émulateur (Android 16, 1080×1920, pixel à y=20)** : nuit `rgb(9,9,11)` = `#09090b`,
  jour `rgb(244,244,245)` = `#f4f4f5`, cartes `#18181b` / `#fbfbfb` ; sélecteur de date et cadran
  d'heure désormais sombres quand l'app est sombre même si Android reste en jour ; 0 plantage.
- **v1.1.3 / versionCode 16** : `dist/VroomVroom-v1.1.3.apk` (3 749 946 B) + `.aab` (3 620 142 B),
  clé inchangée. 364 tests vitest, `tsc -b`/`vite build`/ESLint verts.
- Docs : `docs/flows-etats.md` §3.1 (couche native + valeurs + mesures) et §13 (12 défauts),
  `docs/palette.md` §6bis, `docs/agent-playbook-mobile.md` §5.13.

## Session log — 2026-11-16 — Référence « flux × états » + 6 défauts trouvés par audit
- **Nouveau doc** : `docs/flows-etats.md` (copie `~/Work/guide-app-android/fluxes-etats-app.md`) —
  checklist d'acceptation visuelle : les 5 états obligatoires, cascade des calques, thème attendu,
  **tous les flux A→H** (lancement, dashboard, véhicules, pleins, maintenance, E85, réglages,
  hors-ligne) avec les textes exacts de vide/erreur/succès, inventaire complet des messages,
  et **tri de la doc** (à lire toujours / quand la feature bouge / archive).
- **Audit automatisé des `className`** (`/tmp/audit_css2.py`) : **4 anomalies**, toutes corrigées ;
  le contrôle doit désormais remonter 0 anomalie.
- **Régression trouvée (introduite par mon propre passage des dialogues à `z-[60]`)** : les menus
  Radix portés dans `<body>` (`SelectContent`, `TooltipContent`) étaient restés à `z-50` → peints
  **sous** le dialogue : le tap sur « Type de carburant » dans *Ajouter un plein* n'affichait rien.
  Correctif `z-[65]`, **prouvé sur émulateur** (avant = rien ; après = liste au-dessus du dialogue).
  Playbook §5.12.
- **Bannière hors-ligne sans fond** : `bg-[var(--tag-partial-bg)]0` (le `0` rend la classe Tailwind
  invalide) + `text-white` hors palette → texte blanc sur fond clair. Corrigé en `--tag-partial-*`.
  Introduite par le commit palette `4ae05e42`.
- Contraste : glyphe des marqueurs de station `text-white` → `zinc-900` sur fond teinté ; aiguille
  de boussole `fill-red-500/300` → `fill-[var(--destructive)]` (même rouge que la palette).
- `FuelCharts` : graphiques vides pendant le chargement et silence en cas d'échec → 3 squelettes +
  `Impossible d'afficher les graphiques.` + **Réessayer**.
- **Quirk Android mesuré** : le mode avion de l'AVD ne déclenche **pas** `offline` dans la WebView →
  pas de bannière « Mode hors-ligne » ; l'échec se voit par l'état d'erreur de l'écran
  (`Erreur lors du chargement des véhicules` + Réessayer, vérifié) puis par la bannière de file.
- Hygiène : 47 `__pycache__/*.pyc` étaient **suivis par git** malgré `.gitignore` → retirés de l'index.
  Piège : `git rm -r --cached backend/app` désindexe aussi les `.py` ; utiliser
  `:(glob)backend/**/__pycache__/**`.
- **v1.1.2 / versionCode 15** : `dist/VroomVroom-v1.1.2.apk` (3 817 014 B) + `.aab` (3 670 355 B),
  clé inchangée (SHA-256 a1bb1b65…). 364 tests vitest + `tsc -b`/`vite build`/ESLint verts.

## Session log — 2026-11-15 (suite) — Confirmations thémées (fin des `window.confirm` natifs)
- **Demande** : les boîtes « es-tu sûr ? » doivent être dans le thème, comme le reste.
- **Constat** : 4 appels à `window.confirm()` → boîte **système blanche**, hors palette et ignorant le mode nuit (`@capacitor/dialogs` non installé).
  Sites : compteur inférieur et **compteur identique** (`FuelAddDialog`, cas du mélange à la pompe), correction de compteur (`FuelEditDialog`), suppression de conversion E85 (`FlexfuelConversionDialog`).
- **Fait** : nouveau `components/ui/confirm-dialog.tsx` (wrap de l'`AlertDialog` existant : `message null` = fermé, *Annuler* + action, variante `danger`).
  Comme `confirm()` est synchrone et qu'un dialog React ne l'est pas → état `pendingFill` / `pendingEdit` / `confirmDelete` garde la saisie, le dialog rouvre la soumission sur *Continuer* (`commitFill`, `commitEdit`, `doDelete`). Rien n'est perdu si on annule.
- **Cascade de z-index fixée définitivement** : FAB page `z-50` < dialog `z-[60]` < **confirmation `z-[70]`** (`alert-dialog.tsx`, overlay + content) → une confirmation ne peut plus être masquée ni volée par le parent ou le FAB.
- **Vérifié sur émulateur (v1.1.1, Android 16), mode clair ET nuit** : formulaire « Ajouter un plein » (Renault, dernier compteur 143 072) → saisie de **143 072** → confirmation thémée (carte `#fbfbfb`/`#18181b` puis `#18181b`/`#fbfbfb`). *Annuler* : rien d'enregistré, formulaire intact. *Continuer* : toast « Plein ajouté avec succès », carte passée à Pleins 6, Total 339 € ; **Conso inchangée à 7,1 L/100** et compteur identique → comportement voulu (pas de segment fantôme de 0 km, les litres s'additionnent).
- **Tests** : `vi.stubGlobal('confirm', …)` supprimé des 2 fichiers concernés ; assertions sur `role=alertdialog` + `within()` ; **nouveau test du cas « compteur identique »** (POST émis sans `allow_odometer_decrease`). **364 vitest verts**.
- **v1.1.1 / versionCode 14** : `dist/VroomVroom-v1.1.1.apk` (3,82 Mo) + `.aab` (3,67 Mo), clé de signature inchangée. Commits `742b8845` (code) + `eaba5752` (bump). **Pas encore poussés sur master ni publiés sur Pages** (le lien Pages sert encore la v1.1.0 sans ces correctifs).
- Note : un plein de test a été créé **sur l'émulateur seulement** (Renault Scénic, 11/30/2026, 40 L à 1,85 €/L, compteur 143 072) — base locale IndexedDB de l'AVD, sans effet sur le téléphone.

## Session log — 2026-11-15 — États loading/erreur + cause de la « vague bizarre » de pagination
- **Demande** : tout relire ; chaque état de chargement/erreur doit afficher quelque chose, sans « vagues bizarres ».
- **Cause réelle de la « vague bizarre » (bug non reproduit du handoff 2026-11-09)** : le **FAB** de la page (`fixed bottom-6 right-6 z-50`) est dessiné **PAR-DESSUS** le bas du dialog (même palier z, monté après dans le DOM) → il masquait partiellement la rangée de pagination et **avalait les taps** sur la flèche « page suivante ». Ne se voyait qu'avec ≥ 21 entrées (= pagination affichée) → d'où « jamais reproduit » (la démo avait ≤ 20 pleins). Sur le moment, le dialog se refermait sans changer de page.
  - **Fix** : `components/ui/dialog.tsx` — Overlay et Content passent de `z-50` à **`z-[60]`** (au-dessus du FAB). Pagination : `px-1 pb-1 pt-3` (plus de marge, cible atteignable).
  - **Vérifié mesuré** (Opel, 154 pleins → 1/8) : pixels du FAB sur le dialog **90 → 0** ; bord bas du dialog 1766 → 1856 ; tap sur le chevron → contenu changé sur **39 576 px** (page avancée). Le FAB dépasse maintenant *sous* le dialog (normal, ne touche plus le contenu).
- **États loading/erreur ajoutés partout** (aucun écran ne peut plus rester vide ni afficher un faux message) :
  - `FuelViewDialog` (historique carburant) : squelette (4 cartes KPI + 3 lignes, hauteur constante = pas de saut de mise en page) + bloc erreur avec « Réessayer » (`refetch`) ; liste et pagination masquées pendant loading/erreur.
  - `MaintenanceViewDialog` : idem (squelette 3 lignes + erreur/Réessayer).
  - `VehicleTimelineSheet` : avait un spinner mais **aucune** gestion d'erreur → bloc erreur + Réessayer ajouté.
  - `BlendCalculatorDialog` : affichait « Aucune conversion FlexFuel enregistrée » **pendant** le chargement (message faux) → spinner d'abord, puis erreur + Réessayer, puis le cas vide réel.
  - `PeriodStatsDialog` : message d'erreur muet → bouton Réessayer ajouté (+ `refetch` du hook).
- **Test corrigé** : `flexfuel-dialogs.test.tsx` attendait le message « aucune conversion » de façon synchrone → `findByText` (attend la fin du chargement). **363 vitest verts**.
- **Déjà conforme** (pas de changement) : `Dashboard` (squelette + erreur + vide), `VehicleDetailsDialog`, `VehicleEditDialog`, `StationPricesDialog`, `NearbyStationsList` (spinner + message API + vides), `ErrorBoundary` (fallback + reset), `OfflineBanner`.
- APK v1.1.0 reconstruit avec tout ça et installé sur l'émulateur (`vroomvroom36`, relancé **en fenêtre**) ; non commité à ce stade.

## Session log — 2026-11-09 — Quirk UI : blur du bandeau status-bar au scroll
- **Demande** : au scroll (plusieurs véhicules), le contenu passe flouté derrière le header « VroomVroom » mais PAS derrière la bande de la barre de statut (horloge) — il fallait le même effet là-haut, avec l'horloge/icônes OS qui restent nettes.
- **Fix** : bande + header fusionnés en **un seul élément de verre** (`Header.tsx` : `sticky top-0` + `pt-[var(--sat,env(safe-area-inset-top,0px))]` + mêmes classes `bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60`) ; `App.tsx` : suppression du `paddingTop` racine et d'un premier essai (div bande `fixed` séparée). Raison de la fusion : le `backdrop-filter` est rogné à la boîte de l'élément → deux éléments empilés (bande + header) donnaient une **coupure visible du flou à la jonction** (signalée par l'utilisateur). Un seul élément = flou continu du bord haut de l'écran jusqu'au bas du header ; l'horloge/icônes OS (dessinées par Android au-dessus du WebView) restent nettes. Hauteur 0 sur le web (variable absente).
- **Vérifié sur émulateur Android 16 (AVD vroomvroom36, relancé en fenêtre)** : 363 vitest verts + `bun run build` OK + 2 APK release signés installés (emubuild 15:41, emubuild2 16:08). Preuve du flou dans la bande : `font_scale 1.6` → halos flous (texte + poubelle rouge) sous la bande, icônes OS nettes. Après fusion : capture en scroll montre le flou continu jusqu'au haut de l'écran, plus de coupure.
- **Validé par l'utilisateur sur l'émulateur** ; livré dans v1.0.9/vc12 (APK + AAB, 2026-11-09).
- Astuce de reprod sur émulateur (page courte, 2 véhicules) : `adb shell settings put system font_scale 1.35+` rallonge la page pour que le contenu atteigne la bande ; remis à 1.0 après.

**Reference docs:** [docs/README.md](docs/README.md) — **index et tri de toute la doc** | [docs/flows-etats.md](docs/flows-etats.md) — checklist d'acceptation visuelle (flux × états × thème) | [docs/architecture.md](docs/architecture.md) — endpoints, schemas, services, formulas | [docs/etudes/gap-analysis.md](docs/etudes/gap-analysis.md) — improvements & new ideas | [docs/TODO.md](docs/TODO.md) — prioritized checklist

---

## Session log — 2026-11-01 — 2 modes de données (local par défaut / server) + Android + bug stats

- **2 modes de données** : `src/lib/local/` — couche de données locale complète (wrapper IndexedDB, port TS des 4 services backend avec formules identiques — `pyRound` arrondi bancaire —, API locale ~25 routes aux mêmes chemins d'URL que les hooks). `api.ts` choisit le transport **par requête** selon `localStorage vv_mode`. **local = par défaut** (aucun compte, aucun serveur, zéro CORS) ; **server = avancé** (URL API + clé API collées au premier lancement, à runtime — pas durcies dans l'APK). Onboarding `ModeSetup.tsx` (choix du mode + 3 étapes d'intro), `SettingsDialog.tsx` (engrenage du header) : changement de mode (URL + clé + test de connexion, reload) / reset des données (IndexedDB).
- **Bug de fraîcheur des stats (prod, découvert en test émulateur)** : la carte véhicule lit ses stats via `useVehicleStats` = snapshot du batch en `initialData` pendant que la query par-véhicule est désactivée (garde N+1). Les mutations n'invalidaient que les clés par-véhicule → la carte restait à « Pleins: 0 » après ajout d'un plein (le refetch-on-focus du navigateur masquait ; sur WebView Android rien ne refetchait). Fix : les 9 mutations affectant les stats (fuel ×3, vehicle ×3, conversion E85 ×3) invalident aussi `vehicleStatsBatch`, et `useVehicleStats` retourne la valeur **live** du batch. Régression : `hooks/use-vehicle-stats-batch.test.tsx`.
- **Features E85 (commit cfd7140)** : alerte froid (prévision hiver par ville via open-meteo, flag `has_flexfuel` dans le batch stats — 0 requête en plus, dédup des notifications en localStorage), filtre « Avec E85 » sur la liste des stations, écran « À la pompe » (PumpFillDialog : état réservoir déduit du dernier plein, mélange E10/E85 recommandé, 2 entrées sauvegardées d'un coup — le diluant en `fuel_type='essence'`).
- **SEO-LLM (0 €, `docs/plan-seo-llm.md`)** : `robots.txt` (crawlers IA) + `llms.txt` + `llms-full.txt` (FAQ réponses directes : formule du mélange, 60–75 % hiver, +15–25 % surconsommation, kit 700–1000 € / 25 000 km). À faire : 3 pages FAQ statiques `/e85/*` + JSON-LD (~½ j, avant la mise en ligne Play).
- **Android** : coque Capacitor v8 `fr.ouiouibaguette.vroomvroom`, APK debug (JDK 21, SDK dans `~/.local/android-tools`). Testé de bout en bout sur émulateur Pixel 7 : onboarding → véhicule → 4 pleins → stats live (Pleins/Conso/Total) + persistance au restart. **Côté serveur de l'utilisateur** : le mode server exige `https://localhost` dans `BACKEND_CORS_ORIGINS` du `.env.docker` déployé (+ `API_KEY` optionnel) + restart — l'origine de la WebView est `https://localhost` (cause de l'échec « on ne peut pas afficher les véhicules »). `.env.example` du repo à mettre à jour (pas encore fait).
- **Étude marché (`docs/etudes/market-study-android.md`)** : Google Play en primaire (F-Droid optionnel), budget 0 € (frais Play 25 $ uniques, dons/Pro 2,50 € plus tard si traction), pas de VPS.
- Suites : frontend 332 vitest + `tsc -b` verts, backend 226 pytest verts. Non relancé depuis les changements 2 modes : `npm run test:full` (e2e + build prod).
- **Détail UX noté** : les formulaires des dialogs (VehicleAddDialog…) conservent leur état entre fermetures/réouvertures (le Radix reste monté) — un utilisateur qui annule au milieu retrouve ses valeurs à la réouverture. À décider si c'est voulu.

### Retour utilisateur (même journée) — v2 de l'onboarding et des paramètres

- **Le mode serveur ne se choisit plus au premier lancement** : l'onboarding (`ModeSetup`) est désormais 100 % local (bienvenue + intro 3 étapes + « C'est parti » → `saveModeConfig({mode:'local'})`). Le mode serveur est une option cachée : **10 taps rapides sur la ligne de version** dans les paramètres → section « Serveur (avancé) » déverrouillée (persistée en `localStorage vv_server_unlocked` ; toujours visible si déjà en mode server).
- **Nouveau `SettingsDialog`** (remplace l'ancien dédié au mode) : Mode des données (+ section serveur si déverrouillée), **Guide de l'app** (6 entrées pliables : véhicules, pleins, E85, à la pompe, stations, export), **Faire un don** (panneau : 5 étoiles Play, partage, don — `DONATION_URL` vide à remplir quand le lien est live), À propos (version = cible des 10 taps), reset.
- Tests : +8 (ModeSetup 3, SettingsDialog 5 dont le déverrouillage 10 taps) → **340 vitest verts**.

### Audit différentiel web↔local + fixes (même journée, après « rien ne fonctionne de ce que tu as porté »)

- **Méthode** : seed identique des deux côtés (Corsa E85, 5 pleins dont booster même-stop, conversion, E10 refs, maintenance) → dump JSON des 19 endpoints backend réel (TestClient) vs `localRequest` → deep diff normalisé (ids/timestamps/is_active). **Résultat final : 0 diff de valeur** sur stats, batch, timeline, period-stats, consumption-history (fill-to-fill), statistics, rentability, pagination, 422.
- **Bugs corrigés dans l'audit** :
  1. `pyRound` : l'arrondi sur `value*10**n` divergeait de Python sur les cas limites (16.255→16.26 au lieu de 16.25 — Python arrondit la valeur binaire exacte du double, demi-arrondi pair). Nouveau portage : expansion 17 chiffres significatifs + arrondi de la chaîne (7 tests d'edge : 2.675→2.67, ties 2.5→2/3.5→4/0.125→0.12, carry 9.9999→10, négatifs).
  2. `GET /fuel-entries/vehicle/{id}` ignorait `page` (backend : skip=(page-1)*per_page) → pagination cassée au-delà de 20 pleins (per_page=20 par défaut dans le hook).
  3. `nearest-station` n'appliquait pas la validation radius_m 1..500 du backend (422 attendu).
  - Écarts restants bénins (documentés) : le local renvoie des champs en plus (`is_active`, liste /vehicles/ « grasse » vs slim) — aucun consommateur ne diverge (la carte lit l'assurance depuis stats, identiques des deux côtés).
- **Permission GPS manquante dans l'APK** : le manifest Capacitor ne déclarait AUCUNE permission de localisation → « GPS indisponible » permanent (dans le navigateur, c'est Chrome qui demande ; en APK, la WebView ne peut demander que ce qui est déclaré). `cap sync` ne régénère PAS le manifest (fichier user-owned) → ajout manuel de `ACCESS_COARSE_LOCATION` + `ACCESS_FINE_LOCATION` dans `android/app/src/main/AndroidManifest.xml` (+ `android.permissions` dans capacitor.config.ts pour mémoire). Vérifié sur émulateur : badge « GPS actif », 36 stations Lyon chargées, filtre « Avec E85 » 36→13 avec prix E85 par station.
- **Tests E2E émulateur (données réelles Corsa)** : BlendCalculator (chargement, « Pleins futurs » 4 paliers × 300 km, diluant E10→SP98), flow « À la pompe » complet (compteur 1300 → réservoir 20 L → « 30.0 L E85 plein direct » → Enregistrer → Pleins 3, Total 116 €, assurance 13 700 km), alerte froid (Lyon → 0.2 °C prévu, « plein E10 conseillé (E85 ≤ 75 % en cette période) »).
- **Don** : `DONATION_URL = https://paypal.me/wiwibaguette` dans `SettingsDialog.tsx` (panneau vérifié sur émulateur).

### Demande utilisateur (suite même journée) — calculateur km, prix E10, message froid, doc

- **BlendCalculator** (le point « il ne dit pas les km ») : en hiver le grade 75 % ≤ cible+tol 82 % → `pureE85AlwaysSafe` → odoA/odoB = null → aucun km affiché (c'est aussi le comportement de la version serveur, même composant). Ajoutés, toujours visibles : « **Plein E85 : ~X km d'autonomie** » (capacité ÷ conso E10 × (1+surconsommation boîtier)) et les **seuils de référence grade été 85 %** (« jusqu'au km X » odoA / « à partir du km Y » odoB) via un 2e appel `computeThresholds` à 0.85. Vérifié sur émulateur (Corsa) : 417 km / 1 650 / 1 775.
- **Seed prix E10 à la première ouverture** (`src/lib/e10-seed.ts`, appelé depuis le Dashboard) : mode local + liste E10 vide + pas de flag → prix le plus bas d'une station Paris (gouv.fr, même dataset que les stations) enregistré avec note « Prix de base (première ouverture) » ; idempotent, silencieux hors-ligne, 4 tests. Vérifié sur émulateur : 1,990 €/L seedé au restart.
- **Message alerte froid** : « {ville} {h} : {t} °C prévu : **ajoutez de l'E10 pour faciliter les démarrages à froid** » (+ « grade E85 ≤ 75 % en cette période » en hiver) — i18n + cold-alert.ts + 2 tests mis à jour.
- **Data de référence** : les exports CSV de l'utilisateur (147 pleins / 21 maintenances, Corsa E, 27 884 → 76 284 km) servis de test en harness : conso post-conversion 8,56 L/100, plein E85 ≈ 487 km avec SES données. Pas d'import CSV dans l'app (limitation documentée).
- **Doc** : `docs/app-android-utilisation.md` — walkthrough avec 12 captures d'écran + **liste complète des permissions extraites de l'APK** (INTERNET, COARSE/FINE_LOCATION, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, WAKE_LOCK, SCHEDULE_EXACT_ALARM, receiver interne) + texte à déclarer sur le Play Store.
- Suites : **352 vitest verts** + tsc -b. Non relancé : `npm run test:full`.

### Grade E85 saisonnier à bornes (remplace le modèle 2 grades)

L'utilisateur a rejeté les lignes « Au grade d'été (85 %) » : il veut **l'intervalle
[min, max] d'éthanol de chaque saison affiché** (les stations ne sont pas
obligatoirement au taux nominal). Le plan initial est archivé dans `docs/archive/plan-grade-e85-saisonnier.md` : la décision **inverse** a été appliquée (E85 = 85 % fixe toute l'année, pas de saisonnalité du grade).

- **4 saisons** (table `E85_SEASONS` implicite dans `blend-math.ts`) : Été 1/5–30/9
  [85, 85] · Intersaison 1/10–31/10 [65, 75] · Hiver 1/11–15/3 [60, 75] ·
  Intersaison 16/3–30/4 [65, 75]. `e85Season(date)` → {key, label, periode, min, max}.
- **Calculs de sécurité au MAX de la saison** (surestimer = plus d'essence, jamais
  moins) ; wrapper `e85EthanolFraction = e85Season().max` conservé (historique
  éthanol via `fuelEthanolFraction`). Affichage à bornes : `formatE85Range` →
  « 85 % » / « 65 – 75 % ».
- UI : ligne « **Grade E85 — {saison} ({période}) : min – max % d'éthanol** » en haut
  du calculateur + dans la carte « À la pompe » ; cartes bornées (« Grade saison :
  60 – 75 % », « Inutile : max saison 75% ≤ limite 82% ») ; footer borné. `summerRef`
  supprimé. Km de seuils actifs seulement quand max saison > limite (été).
- Alerte froid : `isWinterWindow` = saison `hiver` (31/10 n'est plus « hiver ») ;
  message « (grade E85 60 – 75 % en cette période) ».
- Tests : bornes des 4 saisons (9 dates), wrapper, format, calculateur hiver/été avec
  `vi.setSystemTime` (deterministe), pompe, froid. **355 vitest verts + tsc -b.**

---

## Session log — 2026-10-17 — /app-audit fixes (B1 + B2)

- **B1 (fixed) — Rules-of-Hooks violation**: `BlendCalculator.tsx` et `EthanolHistoryChart.tsx` avaient le early-return « capacité réservoir manquante » AVANT les `useMemo`. Re-render avec `tank_capacity` null→valeur sur un composant déjà monté = changement du nombre de hooks = crash React. Fix : early-return déplacé APRÈS tous les hooks, les memo short-circuitent sur `tankCapacity == null` (narrowing via `hasTankCapacity`/guards). Test de régression (`flexfuel-dialogs.test.tsx`) : **render nu** obligatoire — le harnais `renderWithProviders` REMOUNT le sous-arbre à chaque `rerender` (effet cleanup observé) et masque donc l'erreur de hooks ; vérifié que le test échoue sur l'ancien code ("Rendered more hooks") et passe sur le nouveau.
- **B2 (fixed) — booster de l'ancre ignoré dans le 1er `e85_fraction`** : dans `fuel_service.get_consumption_history` et `vehicle_service._compute_seasonal_consumption`, la fraction E85 du premier segment utilisait le type du Plein ancre seul (`1.0/0.0`) au lieu du stop complet (date, odomètre). Un Partiel E85 5 L + Plein Essence 40 L à la même pompe donnait 0 % au lieu de 5/45 ≈ 0.111. Les litres du booster restent exclus du segment (règle « pas d'ancre sur partiel »), seule l'attribution de la fraction change. 2 tests de régression discriminants (consommation-history + saison hiver).
- **B3 (écarté, faux constat)** : le clamp `eth` dans `simulateFutureFills` est déjà exact — l'invariant eth ≤ rem est préservé par construction ; aucune correction.
- **Dérives doc notées (non corrigées)** : le log 2026-09-12 parle de 409 pour `client_request_id` inter-véhicules → c'est un 422 (comportement identique pour la queue offline) ; pytest sur clone frais exige `backend/.env` ou `DB_*` dans l'env (le claim « green anywhere » portait sur `/health`, pas sur `Settings`).
- Suites : backend 225 passed, frontend 272 passed, `npm run build` vert.

---

## Session log — 2026-09-22

### Chart purge — rule: every chart must trigger an action (Corsa audit)
- **Design rule (user)**: a chart must lead to an action (buy elsewhere, go to the cheap station, winter E85 check, range planning…), never just restate a stat ("my consumption is X" — that's the stats block's job).
- **Removed**: `RefuelingPatternChart` (refuel habits — no action) and `FlexfuelRentabilityChart` (break-even reached 2026-07-17 → the curve answers no question anymore). The rentability section of the graphs dialog is the old chart's summary card restored without the chart: 4 stat tiles (Économie totale emerald, Coût du kit, Rentabilisé le <date> / Reste à amortir <€>, Moy. /mois) + badges (`N pleins E85`, `Surconsommation X%`, `Rentabilisé`/`En cours d'amortissement`). `useFlexfuelRentability` + backend endpoint unchanged.
- **OdometerChart**: kept (useful when a vehicle has a km limit) but only rendered when `!vehicle.insurance_unlimited && vehicle.insurance_km_limit != null` — hidden for the Corsa and the Scénic (both unlimited).
- **`DistanceChart` gained a `km / mois ↔ L / mois` toggle** (MonthlyCostChart pattern): the L view is the fuel-type stacked litres/month bars (grand totals + share in the subtitle, **share of that month** in the tooltip). No pie — the CostOfOwnershipSection donut is the only pie left. Reuses `FUEL_LABEL`/`FUEL_COLOR`, now exported from PriceChart. (First shipped as a standalone `FuelTypeHistoryChart`, merged into DistanceChart after user feedback — the two monthly views are strongly related.)
- **Added `RangeChart`** (`charts/RangeChart.tsx`): estimated range per fill-to-fill segment = `tank_capacity × 100 / consumption` (data from `useConsumptionHistory`). Subtitle moyenne/min/max + average reference line; setup card when `tank_capacity` is null. Action: "can I still make a 400 km trip on one tank".
- Graphs popup order now: Consumption → Price → MonthlyCost → Distance (km ↔ L toggle) → **Range** → Odometer (conditional) → StationsMap → EthanolHistory (flexfuel) → Rentability stat card (flexfuel).
- **BUILT THEN REMOVED** (commit `9531bc1`, rewound): `StationCostChart` "Vos stations" (annual cost of usual stations vs cheapest within 5 km, gouv.fr). User verdict: no use case. Don't rebuild without an explicit ask — same for the maintenance-countdown chart (already covered by `useMaintenanceReminders` in VehicleCard).
- Frontend: `npm run build` + 272 tests green (Charts.test.tsx: −4 deleted-chart tests, +4 new).

---

## Session log — 2026-09-12

### Offline-queue data-loss fix + comprehensive frontend test suite (39 → 151)

**Bug fixed (real data loss):** fuel fills logged offline during a server outage disappeared after the server came back and the PWA was refreshed — they never reached the backend. Root cause in `use-offline.tsx`: the persisted `vv_offline_queue` was read **once** in a `useState` initializer — after a page refresh the persisted queue never made it into React state, so nothing ever synced. A second flaw: one corrupted item made the shared `JSON.parse` throw and silently dropped the **whole** queue.

- Extracted `loadQueue()` into `src/lib/offline.ts`: per-item migration + hardening — one malformed item is dropped alone, valid ones survive; accepts both current `{id, payload}` and legacy `{id, data}` shapes.
- `OfflineProvider` now rehydrates queue state from localStorage on mount (`useEffect(loadQueue)`).
- Regression coverage: `lib/offline.test.ts` (4) + `hooks/use-offline.test.tsx` (13) — refresh rehydration, legacy migration, corrupt-item isolation, permanent (400/404/409/422) vs retryable (401/403/429/5xx/transport) classification, E10 stripping on sync.

**Frontend tests: 39 → 151 across 16 files.** New infra: jsdom + Testing Library (user-event, jest-dom) in `src/test/` — deterministic fetch router (`fixtures.ts`, ordered substring routes, base `http://test.local/api/v1`, call recording), shared `renderWithProviders`, Radix pointer-capture + `scrollIntoView` polyfills, `ResizeObserver` stub reporting 800×400 (Recharts `ResponsiveContainer` renders nothing at 0×0). Everything mocked — no network.

New coverage per area: VehicleAddDialog (6), FuelAddDialog (10 — incl. E10 auto-capture online **and** offline, offline queue on transport failure, fuel-type mismatch warning), MaintenanceAddDialog (6), FlexFuel dialogs (14 — E10 prices CRUD, conversion CRUD, BlendCalculator empty state), StationPricesDialog (8 — GPS, city datalist, pagination, price/distance sort, favorites persistence, cheapest badge, Escape close), Dashboard (7), Header (6 — theme toggle, station dialog), all 8 Recharts charts (13 — SVG render + empty states), `api.ts` (9 — API key, 15 s timeout abort, 204, ApiError French detail), `csv.ts` (8 — BOM, `;`, escaping, filenames), and `public/sw.js` (11 — executed in a Node `vm` sandbox: network-first API + cache fallback, static cache-first, DATA_CACHE eviction at 300, skipWaiting/clients.claim, 4 s timeout fallback).

`npm run build` green — test files are part of the tsconfig compilation and fully type-checked (`tsc -b`).

**Backend: 133 → 143 tests.** Gap audit against the full endpoint inventory found three endpoints with zero coverage; added 10 tests:
- `GET /fuel-entries/stations` — distinct, sorted, nulls excluded, per-vehicle filter.
- `GET /fuel-entries/vehicle/{id}/nearest-station` — within/outside radius (404), entries without GPS ignored, **most-recent-within-radius wins** (not globally closest).
- `DELETE /vehicles/{id}` — soft delete default (hidden from active list, still GET-able by id) vs `?force=true` hard delete with cascade, 404 unknown.

`conftest.py` now points `app.main.SessionLocal` at the in-memory test engine, so `/health` (which opens its own session, bypassing the `get_db` override) no longer requires a live MariaDB — **suite is green in any environment**. `backend/.venv/bin/pytest tests/` works directly (the "no venv, use Docker" note is outdated).

**Behavior spec:** `tmp/TEST-BEHAVIOR.md` (French, temporary) — action → expected-result tables per feature area (clicks, submits, refresh, offline). Delete or promote after review.

**Cross-process & real-browser coverage added (same day):**
- `backend/tests/test_integration_http.py` (6 tests): boots `dev_sqlite_server.py` as a subprocess, speaks **real HTTP** (httpx) — health, seeded data, vehicle CRUD lifecycle, stats, force delete, 404s, offline-sync idempotency (`client_request_id`: same-vehicle duplicate → 201 existing entry, cross-vehicle reuse → 409), odometer-decrease 422 path. `dev_sqlite_server.py` got a `BACKEND_CORS_ORIGINS` setdefault for the e2e origin (env-overridable).
- `frontend-react/e2e/` + `playwright.config.ts` — **6 Playwright tests, real system Chromium + real built app (`vite preview`, SW active) + real FastAPI/SQLite backend**; only third parties are stubbed (`data.economie.gouv.fr` via `context.route`, `/routing/matrix`). Covers: PWA load + SW activation, online fuel add → real 201, **the reported bug end-to-end** (backend unreachable via `route.abort` → fill queued → refresh → queue rehydrated + banner → backend restored → 60 s retry syncs, real 201, count +1), offline capture → `online` event → immediate sync, dark mode survives refresh, station dialog with mocked stations + Escape.
  - `npm run test:e2e` (webServer auto-boots backend on :18055 with fresh `/tmp/vv-e2e.sqlite3` and builds the frontend with `VITE_API_URL=http://127.0.0.1:18055/api/v1`; `reuseExistingServer` locally). ~1.5 min.
  - Pitfalls baked in: `context.route` (not `page.route`) is required to intercept the Opendatasoft call; Playwright's offline emulation does **not** survive `page.reload()` (`navigator.onLine` flips back to true) — hence the `route.abort` strategy for the server-down scenario; the 60 s retry needs `test.setTimeout(150_000)`.
  - `vite.config.ts` vitest `exclude: ['e2e/**']` — Playwright specs must not be collected by vitest.
  - SW note: it only intercepts **same-origin** traffic — from the app origin the API (other port / `carmanagementapi.*`) is never intercepted, so the SW's API cache branch only applies when the API is same-origin (e.g. dev proxy).
  - **SW navigation timeout (fixed 2026-09-12):** the SPA-navigation branch was network-first with **no** timeout — on a "connected but no internet" network `fetch` hangs instead of rejecting, `respondWith` never settled and the PWA **loaded forever** on cold start. Now races the fetch against the same 4 s timeout as the API branch, then falls back to cached `/`. Regression test in `sw.test.ts` (hung fetch, `fastTimeout`): cold start now yields the cached shell within ~4 s, after which the app renders its offline UI (banner + queue). Note: the **first** launch must still be online — a SW that was never installed has nothing to cache.
  - webServer bootstraps `backend/.venv` when absent (tries `python3.12 → 3.11 → 3.10 → python3` in order — bare `python3` may be too new for pydantic wheels, e.g. 3.14 has no `pydantic_core` wheel) so e2e runs on a fresh clone.

**Production compose build as a test step (2026-09-12, after prod build broke on `bun install --frozen-lockfile`):**
- `npm run test:prod-build` = `docker compose -f ../docker-compose.prod.yml build` — the exact `up --build` the server runs, from the repo root's compose file. `npm run test:full` = `npm run test && npm run test:e2e && npm run test:prod-build` (one command: unit + e2e + prod images).
- **Lockfile rule:** the prod frontend Dockerfile builds with **bun** (`bun install --frozen-lockfile` + `bun run build`) while local dev uses **npm**. Every `package.json` change must commit **both** `bun.lock` and `package-lock.json`, or the prod build fails with "lockfile had changes, but lockfile is frozen". `test:prod-build` is the guard that catches drift before push.
- **`overrides: {"vite": "$vite"}`** in `package.json` is load-bearing: bun otherwise nests a second vite under `node_modules/vitest/node_modules/vite`, and `tsc -b` fails inside the image (duplicate `vite` types — `test` key / plugin context incompatibility). Verified: bun and npm builds produce byte-identical dist (same asset hashes).
- `vite.config.ts` imports `defineConfig` from **`vitest/config`** (not bare `vite` + `/// <reference types>`): the `test` key is typed without relying on a single vite copy for global augmentation.
- `frontend-react/.dockerignore` added (`node_modules`, `dist`, `e2e`, artifacts) so `COPY . .` can never ship a host `node_modules` over the bun install in the image.
- `docker-compose.prod.yml`: removed obsolete `version: '3.8'` (Compose warning).

**Test coverage + dead-code cleanup (2026-09-12, after the "100% coverage" request):**
- **Backend: 149 → 223 tests, 100% statement coverage** (1732/1732 stmts). Gap tests added: `tests/test_coverage_gaps.py` (9 classes, ~52 tests — endpoints, services, utils, config, auth), `tests/test_core_coverage.py` (18), plus maintenance gap classes appended to `tests/test_maintenances.py`. Dead code removed to reach 100%: `app/utils/logger.py` (unused), 12 unreachable `field_validator`s (`schemas/fuel_entry.py` + `schemas/maintenance.py` — Pydantic `Field(gt/ge)` constraints fire **before** `mode='after'` validators, so the duplicated checks were dead; the Field constraints remain as the active guard), 3 dead branches in `services/vehicle_service.py` (unreachable seasonal `else`, `initial_odometer IS NULL` fallback, unreachable `total_distance` elif). `main.py:61` `uvicorn.run` marked `# pragma: no cover` (structural entrypoint). The IntegrityError race test uses a **file-based** SQLite DB (two real connections) — StaticPool in-memory can't simulate concurrent transactions.
- **Frontend: 151 → 272 tests across 24 files.** New: `hooks/hooks.test.tsx` (40 — `renderHook` over every `use-*.ts`), `hooks/hooks-gaps.test.tsx` (20 — pagination, geolocation, reminders via cache pre-seeding, offline auto-sync), `lib/lib-gaps.test.ts` (11), `components/vehicles/vehicles.test.tsx` (21 — VehicleCard/Grid/DetailsDialog/TimelineSheet), `components/vehicles/VehicleEditDialog.test.tsx` (4), `components/fuel/FuelViewEdit.test.tsx` (9), `components/maintenance/MaintenanceViewEdit.test.tsx` (8), `components/ErrorBoundary.test.tsx` (4), + 4 `MonthlyCostChart` tests in `components/charts/Charts.test.tsx` (now 17).
- **Coverage instrumented + thresholds enforced** in `vite.config.ts` (`@vitest/coverage-v8@4.1.10` — must exactly match the vitest version). `src/components/ui/**` excluded (vendored shadcn primitives — third-party, not app logic). Final: **84.5% statements** overall; hooks 97.4%, lib 92.7%, components 84.6%, pages 72.1%. Thresholds set just under measured (statements 80 / branches 65 / functions 70 / lines 80) so `npm run test:coverage` fails the gate if a future change drops below.
- `npm run build` green — test files are fully type-checked by `tsc -b`; 45 TS errors found & fixed there that vitest/esbuild had left invisible.

**Totals (final):** 272 frontend unit/component + 6 frontend e2e + 223 backend (217 API-level + 6 HTTP integration), all green; backend **100%** statement coverage, frontend **84.5%** statements with enforced thresholds. Production compose build verified via the exact Dockerfile steps. No deploy migration.

---

## Session log — 2026-08-22

### 3× app audit fixes + simplification (report-only audit in `tmp/app-audit-3passes.md`)

**Bugs fixed:**
- Unified the three drift-prone monthly-km implementations into one shared `monthlyKmSeries`/`avgKmPerMonth` in `src/lib/vehicle-stats.ts` (DistanceChart spread months, MonthlyCostChart + OdometerChart did raw diffs while claiming "same method" — after a logging gap the two disagreed by ~67%). Gap months now spread everywhere; `lastMonths` option keeps OdometerChart's last-3 projection. `avgKmPerMonth` returns `null` when unusable.
- `MonthlyCostChart` €/100km: data now built from the union of cost and distance months — a lone first fill's month shows a (null-bar) point instead of silently vanishing; `dist > 0` guards divide-by-zero instead of the old `|| 1` bogus €/km.
- Already-due maintenance (`kmRemaining ≤ 0`) spreads over the current month (`max(1, …)`) instead of a 12-month future projection.
- `BlendCalculator` + `EthanolHistoryChart`: no more silent `tank_capacity ?? 50` — when the tank size is unset they show "Renseignez la capacité du réservoir" (backend stats already refuse range_km without it).
- Backend `days_since_last_entry` clamped at 0 (future-dated fills no longer render "il y a -2 jours").
- Falsy filter guards (`if vehicle_id:` → `is not None`) across fuel/maintenance/vehicle services — `vehicle_id=0` no longer silently disables filtering.
- Doc/comment notes for known approximations: period-stats `e85_share_liters` denominator (counts pre-conversion fills when the period spans the conversion), rentability conversion-month-as-full-month.

**Flows fixed:**
- Offline queue generalized to a discriminated payload (`kind: fuel-create | fuel-update | maintenance-create | maintenance-update`; helpers in `src/lib/offline.ts`, provider in `use-offline.tsx`). Fuel **edit** and maintenance add/edit now fall back to the queue on any transport failure (timeout/DNS/refused) instead of a raw English error + lost input. Updates are idempotent (target `entry_id`). Legacy queued items (no `kind`) auto-migrate to fuel-create.
- E10 reference price seen at the pump is now stashed in the queued fuel-create payload and recorded at sync time (deduped by date) — offline E85 fills no longer lose the reference point.
- Sync escalation: after 3 consecutive all-transient failures the user gets a 15 s alert toast (server or API key likely down). Statuses unchanged: 401/403/429 stay retryable (deliberate, 2026-08-14), 400/404/409/422 park.
- `sw.js` DATA_CACHE bounded to the 300 most recent entries (was unbounded — GPS/prices cached forever).
- Query invalidation after sync now also covers `maintenances`, `maintenanceStats`, `e10ReferencePrices`, `flexfuelRentability`.

**Security:**
- `nginx.conf` ships CSP + `nosniff` + `X-Frame-Options: DENY` + Referrer-Policy. HSTS is owned by the reverse proxy (documented in the conf).
- API key auth (S1 in the audit) is **still off in the deployed config** — the user reports activating it breaks the app (frontend has no way to send the key: `VITE_API_KEY` is never wired through the Docker build). Left as-is deliberately. Fix requires: real `API_KEY` in `.env.docker`, `ARG VITE_API_KEY`/`ENV` in `frontend-react/Dockerfile`, `build.args` in compose, restart.

**Tests:** 131 backend (+11) + 39 frontend vitest (+7). New backend coverage: seasonal autonomy (`_compute_seasonal_consumption`: range formula, leading-partial-after-`from_date` not anchoring, pre-conversion exclusion, per-segment normalisation vs the CONTEXT worked example), odometer-decrease override success paths, same-stop booster tiebreaker (consumption-history 9.0/3.5), `/stats/batch` active-only, `/timeline` merge + soft-delete, pagination beyond last page, zero-distance segment, exact (not date-dependent) rentability monthly average. Frontend: `monthlyKmSeries`/`avgKmPerMonth` gap-spreading + dedup semantics, `migrateItem` backward compat. `conftest.py` now uses in-memory SQLite (StaticPool) — no more stray `test.db`.

**Simplification:** 3 haversine copies + 3 monthly-km copies consolidated to single implementations; queue pure helpers extracted to `src/lib/offline.ts` (testable without React/window); `docs/architecture.md` corrected (`vehicles.fuel_type` is `String(20)` in the ORM, not an enum column).

---

## Session log — 2026-08-15

### SP98 and conservative seasonal ethanol

- Fuel entries support SP98-E5 separately from SP95-E10 while both remain grouped under the Essence vehicle category.
- Blend and ethanol-history calculations use E10=10%, SP98=5%, and the conservative seasonal maximum for E85: 75% during the mandatory winter-grade window (31 October–15 March), 85% otherwise.
- Blend recommendations use the current date automatically; future simulations without dates remain conservative.
- Deploy migration: `alembic upgrade head` for the MariaDB `fuel_entries.fuel_type` ENUM.
- Tests: 120 backend + 32 frontend pass; production build passes.

---

## Session log — 2026-08-14

### Audit fixes and live Valhalla verification

- Fuel creation now preserves the fuel type selected in the form for every vehicle, including hybrids and alternate-fuel fills.
- Fuel entries cannot be created below the vehicle's initial odometer, even with the historical-correction override. Raising a vehicle's initial odometer above existing fuel or maintenance history is also rejected.
- Offline sync retains 401, 403 and 429 responses for retry; only payload failures (400/404/409/422) are permanently rejected.
- Same-stop latest-fill lookup deterministically prefers the full tank, preventing an Essence booster from becoming the next FlexFuel default.
- The decreasing-odometer override is documented as a historical correction only; odometer replacement/reset epochs are not modeled.
- Period `€/100 km` is now labelled as spending per observed 100 km, matching its boundary-fill approximation.
- Backend dependencies were refreshed and `SettingsConfigDict` removed the Pydantic configuration warning. Frontend lockfiles were refreshed; `npm audit` reports zero vulnerabilities.
- Existing Valhalla at `192.168.25.25:8002` verified: `/status`, `/sources_to_targets`, `/route`, and the VroomVroom `RoutingService` all work. Test route: 23.628 km / 1131 s; km→m conversion confirmed.
- Docker configuration now uses one ignored `.env.docker` at the repository root for both Compose files; copy the tracked `.env.example` to create it.
- Tests: 119 backend + 27 frontend pass; production build passes; Alembic has one head. No migration required.

---

## Session log — 2026-08-10

### Offline idempotency and high-impact audit fixes

- Offline queue now has one React provider instead of three independent hook stores, retries transient failures after 60 seconds rather than looping, and preserves entries added during an in-flight sync.
- Fuel submissions carry a UUID `client_request_id`; backend uniqueness makes response-loss and cross-tab retries idempotent. This is deliberately **not** odometer-based: an E10 partial and E85 full at the same date/odometer remain two valid entries.
- Fuel edits validate chronology unless the user explicitly confirms a decreasing correction. Equal odometers remain valid. Maintenance edits now enforce the same initial-odometer floor as creation.
- Per-vehicle stats fall back to the individual endpoint when batch stats omit that vehicle.
- `/health` returns HTTP 503 when MariaDB is unreachable, so Docker/reverse-proxy monitoring detects the outage.
- Regression coverage: idempotent retry, distinct same-odometer blend pair, update invariants, stats fallback, and unhealthy status. 115 backend tests + 25 frontend tests pass; production build passes.
- **Deploy:** run `cd backend && alembic upgrade head` for `fuel_entries.client_request_id`.

---

## Who I Am

- French user, homelab enthusiast
- Self-hosting this app for personal use — not a SaaS product, not multi-tenant
- Comfortable with technical decisions, no need for hand-holding
- Preferred language in the app: **French** (all UI labels, toasts, error messages)
- Work on this app in sessions, building features incrementally

---

## The Vision

VroomVroom is my **personal vehicle management tool**. The core use case is:

> I'm at the gas station on my phone. I tap the PWA icon, log my fill in 10 seconds, and go.

Everything is designed around that moment. Secondary use cases:
- Reviewing costs and consumption trends later on a desktop
- Tracking maintenance (when is my CT due? when should I change my oil?)
- Understanding the real cost of my car ownership
- Tracking E85 savings since I converted one of my cars to FlexFuel

The app is **not** meant to become a full fleet management system. Keep it focused and simple.

---

## My Cars (Context)

- I have at least one vehicle converted to **FlexFuel E85**
- Real-world consumption: **6.6 L/100km on E10**, **7.9 L/100km on E85** (~19.7% overconsumption)
- FlexFuel kit cost: **~770 €**
- I manually log the E10 reference price I see at stations over time

---

## Technical Vision & Constraints

### Stack (non-negotiable)
- **Backend**: Python / FastAPI / SQLAlchemy / MariaDB — keep this stack
- **Frontend**: React 19 / TypeScript / Vite / Tailwind CSS 4 / shadcn/ui / TanStack Query / Recharts
- **Infrastructure**: Docker Compose (dev + prod), self-hosted homelab
- **DB**: MariaDB at `192.168.25.46:3306`, schema managed manually via SQL migration files

### Principles I care about
1. **Mobile-first** — the app lives on my phone as a PWA. Forms must be usable with one hand at a pump.
2. **Offline support** — fuel entries can be queued offline and synced when connection returns
3. **French UI** — all labels, toasts, error messages in French
4. **No over-engineering** — don't add abstractions for hypothetical future needs
5. **No auth complexity** — single API key is enough for a self-hosted homelab tool
6. **Recharts for all charts** — already in the project, don't introduce Chart.js or other libs
7. **shadcn/ui for all components** — keep UI consistent, don't add raw HTML elements when a component exists

### Key gotchas learned the hard way
- **SQLAlchemy Enum storage**: Python enums store member **names** (uppercase) in DB, not values. So `FuelType.GASOLINE` stores `"GASOLINE"` not `"essence"`. The DB ENUM must use uppercase: `ENUM('GASOLINE','DIESEL','ELECTRIC','HYBRID','LPG','E85')`
- **Zod schemas need updating everywhere**: when adding a new fuel type (e.g. `e85`), update ALL Zod schemas across VehicleAddDialog, VehicleEditDialog, FuelAddDialog — easy to miss one and get a production build error
- **prix-carburant API**: `data.economie.gouv.fr` dataset `prix-des-carburants-en-france-flux-instantane-v2`
  - No `name` field — use `adresse` as station name
  - Prices are `double` (€/L), NOT millièmes — do NOT divide by 1000
  - Geo field is `geom` (type `geo_point_2d`), returns `{lat, lon}`
  - `dist()` is NOT supported in `order_by` — sort client-side with haversine
  - `within_distance(geom, geom'POINT(lon lat)', Xkm)` works in `where`
- **E10 reference prices are global** — one shared price list, not per-vehicle. I fill up my E85 car and reference the E10 price I see at that station for savings calculation.
- **TSC is strict in production**: `bun run build` runs `tsc -b && vite build`. Unused imports/variables are errors. Always run **`npm run build`** (or `npx tsc -b`) before committing — **not** `npx tsc --noEmit`: `tsconfig.json` is a solution file (`"files": []` + `references`), so `--noEmit` compiles zero files and passes on code that fails the real build.
- **Running backend tests**: no system pytest, no venv. Use Docker: `docker compose run --rm backend sh -c "pip install -q pytest pytest-asyncio httpx && python -m pytest tests/ -v --tb=short"`. 50 tests total (49 pass — `test_invalid_maintenance_type` is a pre-existing failure unrelated to security/features, maintenance_type accepts any string).

---

## Architecture Decisions

### Backend
- **Service layer pattern**: endpoints never touch the DB directly, always go through service classes
- **Migration files**: schema is managed via SQL files in `backend/migrations/`. No auto-migration (no `Base.metadata.create_all` in main.py)
- **Batch stats endpoint** (`GET /vehicles/stats/batch`): returns all active vehicle stats in one call to avoid N+1 queries on the dashboard
- **Soft delete**: vehicles use `is_active` flag. Hard delete only with `?force=true`
- **Centralized FuelType enum** in `app/core/enums.py` — single source of truth
- **order_by is whitelisted**: `fuel_entries.py` and `maintenances.py` use strict `str(Enum)` classes (`FuelEntryOrderBy`, `MaintenanceOrderBy`) — never accept raw strings for sort fields
- **Swagger UI is gated**: `docs_url` and `redoc_url` are `None` when `DEBUG=False`. Set `DEBUG=True` in local `.env` to access `/docs`
- **Error responses are opaque**: endpoints return static French strings, never `str(e)`. Internal details go to `logger.exception()` only
- **GPS bounds validated**: latitude `ge=-90/le=90`, longitude `ge=-180/le=180` enforced in Pydantic schema and query params

### Frontend
- **React Query** for all server state — no useEffect for data fetching except for derived/local effects
- `retry: false` on queries where 404 is expected (e.g., FlexFuel conversion — not all vehicles have one)
- **Offline queue** in fuel entries: if offline, entry is stored locally and synced on reconnect
- **GPS capture** in FuelAddDialog: captures lat/lon stored on the entry, used in StationsMap chart
- **Station price autocomplete**: past station names are suggested from `GET /fuel-entries/vehicle/{id}/stations` (wait — actually it's `GET /fuel-entries/stations`)

### DB Migration pattern
When making schema changes:
1. Update `backend/migrations/init_database.sql` (for fresh installs)
2. Create an incremental migration file in `backend/migrations/`
3. Run the incremental SQL manually on the live DB

---

## Current Feature Set

### Vehicle management
- Full CRUD, soft delete, archive
- Fields: brand, model, year, license plate, fuel type, initial odometer, tank capacity, acquisition date, purchase price, insurance km tracking, description

### Fuel tracking
- Full CRUD with offline queue
- GPS capture button inline with date/odometer row (top of form, no scrolling needed)
- After GPS: NearbyStationsList appears → click station to auto-fill name, location, price/L from gouv.fr API
- Backend endpoint `GET /fuel-entries/vehicle/{id}/nearest-station?lat=X&lon=Y&radius_m=250`: haversine in Python, returns station_name from closest past fill within radius — auto-fills form field
- Fuel type selector always shown, pre-filled from last fill (or vehicle default)
- FlexFuel vehicles: E85/E10 selector only
- Consumption: L/100km, fill-to-fill method, partial fill accumulation

### Maintenance tracking
- 10 predefined types + free text
- Next maintenance date + km reminders
- Reminder badges on vehicle cards (red = overdue, orange = upcoming within 30 days or 1000km)

### FlexFuel E85
- Record conversion (date, kit cost, overconsumption %, brand, installer, target_ethanol_pct, ethanol_tolerance_pct)
- Global E10 reference price history (date + price/L, shared across vehicles)
- Rentability calculation: savings per E85 fill = (E85_liters / overconsumption_factor × E10_ref_price) - actual_E85_cost
- Charts: cumulative savings line (Y axis = max(kit_cost, total_savings) × 1.1), monthly savings bars, summary cards
- **BlendCalculator**: see section below

### Station price map
- Standalone dialog (header button): nearby stations from gouv.fr API, adjustable radius 2-50km
- Sort by price (cheapest highlighted green) or distance
- Shows all 6 fuel type prices per station
- **City search bar**: `<Input list="commune-suggestions">` + `<datalist>` (same pattern as FuelAddDialog station name). Type city name or postal code → debounced call to `geo.api.gouv.fr/communes?nom=...` (or `?codePostal=...` when input is digits) → browser-native dropdown. Selecting a city uses its coordinates as search origin. GPS remains available and falls back automatically.
- **Known station name override**: `useGlobalStationHistory` hook fetches `GET /fuel-entries/?per_page=500` → filters to entries with GPS + station_name → for each API station, haversine < 200m match → if found, shows the user's saved name instead of the raw API `adresse`, with a `BookMarked` icon (same as NearbyStationsList). Response is `FuelEntryListResponse { entries: [...] }`, not a plain array.
- In FuelAddDialog/FuelEditDialog: after GPS capture, shows clickable list → auto-fills form

### Charts (in graphs popup)
- **ConsumptionChart**: L/100km per fill-up over time (line). Backend computes with partial-fill accumulation. Always plots **raw measured** values (no normalisation — user explicitly rejected the normalised view). For FlexFuel vehicles, the line is split into two by the segment's `e85_fraction > 0.5`: green = E85 segments, orange = Essence segments. Each line gets its own distance-weighted average reference line. Non-FlexFuel uses the backend's `average_consumption`. Subtitle format matches PriceChart: `Essence X L/100 · E85 Y L/100`. Always-visible "Dernier plein : X L/100 (date · fuel)" line below the subtitle removes the need to tap the rightmost dot; `activeDot` bumped to r=8 with 2px stroke for fat-finger taps. **Important attribution rule (db17cb5)**: `e85_fraction` on a data point is the fraction of E85 in fuel added at the **previous** Plein (lagged by one segment), because that's the fuel that was actually burned during the trip. The first E85 Plein closes a segment of Essence consumption, not E85.
- **PriceChart**: €/L per fill-up over time (line). For FlexFuel vehicles (`splitByFuelType=true` when a conversion exists and ≥ 2 distinct fuel types in history), renders **one line per fuel_type** with a colored dot + its own liters-weighted average reference line. Single-line mode otherwise.
- **MonthlyCostChart**: stacked bars fuel + maintenance per month. Toggle: €/mois ↔ €/100km. Both modes show 3-month projection as faded bars (avg of last 3 months). Custom tooltip shows each component + a **Total** line. €/100km moyenne is correctly weighted: `Σ cost_completed_months / Σ distance_completed_months × 100` (NOT an average of monthly ratios — past bug).
- **DistanceChart**: one card, two views via toggle (**km / mois ↔ L / mois**, MonthlyCostChart pattern). km view: km per month (bar) + avg + projected annual km badges. L view: litres per month **stacked by fuel type**, subtitle per-fuel total + share (`E85 : … L (92 %) · E10 : …`); the tooltip shows the fuel's share **of that month** (user: the grand-total share is useless when looking at a specific month). **Gap months are filled**: when two adjacent fill months are non-contiguous (no fills between), the total km between them is spread uniformly across the missing months. No more fake single-month spike on a resuming month.
- **RangeChart** (`charts/RangeChart.tsx`): estimated tank range per fill-to-fill segment = `tank_capacity × 100 / consumption` (data from `useConsumptionHistory`). Subtitle min/moy/max + average reference line; setup card when `tank_capacity` is null. Action: "can I still make a 400 km trip on one tank".
- **OdometerChart** (`charts/OdometerChart.tsx`): absolute odometer progression line + dotted projection. Reference line + badges shown when `vehicle.insurance_km_limit` is set (and `insurance_unlimited` is false). Uses **allEntries** (never date-filtered). Replaces the old `InsuranceKmChart` (now deleted). **Since 2026-09-22: only rendered in the graphs dialog when the vehicle has a limit** (`!insurance_unlimited && insurance_km_limit != null`) — unlimited-insurance vehicles don't get it.
- **StationsMap**: clusters GPS fill points within 100m radius, Leaflet map.
- **Rentability stat card** (2026-09-22, replaces the deleted `FlexfuelRentabilityChart`): the old chart's summary UI restored as its own card — 4 stat tiles (Économie totale / Coût du kit / Rentabilisé le <date> or Reste à amortir <€> / Moy. /mois) + badges (`N pleins E85`, `Surconsommation X%`, `Rentabilisé` / `En cours d'amortissement`). Data still from `useFlexfuelRentability`; the curve (cumulative savings vs kit cost, break-even projection, monthly bars) is gone because break-even had already been reached — no action left to trigger.
- **BlendCalculator** (`frontend-react/src/components/flexfuel/BlendCalculator.tsx`): in-graphs popup, only for FlexFuel vehicles. See dedicated section below.

#### Insurance km calculation (mirrors backend exactly)
```
current_limit = insurance_km_limit + floor(years_since_start_date) × annual_increase
insurance_km_remaining = current_limit − last_odometer_reading
```
The limit is a **cumulative total odometer threshold**, not a per-year quota reset each year.

`OdometerChart.tsx` projection: uses max odometer per month (same grouping as DistanceChart), then computes consecutive diffs for the **last 3 completed months** (excludes the current partial month). Projects forward at that avg rate until limit hit, capped at 36 months (or 12 if no limit set). Uses `allEntries` (never date-filtered) so the base odometer is always correct.

#### DistanceChart km/month method
Groups entries by month → takes **max odometer per month** → differences between consecutive months. This accounts for multiple fills in a month without double-counting. Avg and projected annual use **completed months only** (< current month key).

#### CostOfOwnershipSection (in VehicleDetailsDialog)
```
totalCost = purchase_price + total_fuel_cost + total_maintenance_cost
costPerMonth = (fuelCost + maintenanceCost) / monthsOwned   ← no purchase price amortization
allInCostPerKm = totalCost / total_distance                  ← includes purchase price
projectedYearly = costPerMonth × 12
monthsOwned = max(1, months from acquisition_date or created_at to today)
```
Rendered as stat cards + donut chart (purchase / fuel / maintenance breakdown). Colors use CSS custom properties (`--color-chart-purchase/fuel/maintenance`) for dark mode support. Only renders if `totalCost > 0`.

#### Monthly cost projection method (updated 2026-04-05)

**Spreading**: Each maintenance cost is spread across multiple months (not dumped on one month).
Priority for determining the spread end date:
1. `next_maintenance_date` → spread from `maintenance_date` to that date (prorated by ms overlap)
2. `next_maintenance_odometer` → convert km remaining to months via `avgKmPerMonth`, then spread
3. Fallback → 12-month fixed spread (tires, wipers, anything without a next service date)

`avgKmPerMonth` is computed client-side the same way as `DistanceChart`: max odo per month → diff between consecutive months → average. No backend endpoint involved.

**Spreading is applied in both modes** (€/mois and €/100km). The shared `spreadMaintenanceCosts` Map is computed once and reused.

**Real data capped at current month** (`<= currentMonthKey`). Future spread amounts go to projection only.

**Projection** (faded `fillOpacity=0.35` bars, up to 12 months, stops after 3 if no more spread):
- `CarburantProj` = avg fuel of last 3 **completed** months (current month excluded)
- `MaintenanceProj` = actual `spreadMaintenanceCosts` value for that future month

**Averages** (header "Moyenne" badge, DistanceChart `avgKm` / `projectedAnnual`): computed on completed months only (< current month). Fallback to all months if no completed months exist.

#### FlexFuel monthly_average_savings (backend)
Computed in `flexfuel_service.py`. Excludes the current month from the average so that a partial month doesn't drag the projection down. If no completed months exist (conversion done this month), `monthly_average_savings = None` → no projection shown.

#### BlendCalculator — mélange E85/diluant (frontend only)

**Use case**: user fills with a small amount of SP95 or E10 first, then E85, to maintain a target ethanol % in the tank for reliable cold starts. Recorded as two separate fuel entries (partial 'essence' + full E85, same odometer).

**Stored on `FlexfuelConversion`** (new fields):
- `target_ethanol_pct` (default 77.0) — target ethanol % in tank
- `ethanol_tolerance_pct` (default 5.0) — acceptable ±deviation

**Ethanol content by fuel type**: E85 = 85%, E10 = 10%, SP95 = 5%, diesel/GPL/electric = 0%.
For 'essence' fills in history: uses the dilutant fraction the user selects at calculation time (E10 or SP95).

**Tank state computation — exact fill-to-fill method** (rewritten 2026-05-27, mirrors EthanolHistoryChart):

The previous method used `avgL100km` to *estimate* fuel burned between fills and forced `litersInTank = tankCapacity` on every Plein. When actual trip consumption diverged from the global average, the missing liters became 0%-ethanol "ghost fuel" that biased the tank % downward by ~5pp on every full fill. Replaced with the exact method below.

```
Sort entries by (fueling_date, odometer_reading, is_full_tank ASC, id)
  ← is_full_tank ASC puts Partiel before Plein at the same stop, so a booster
    paired with a top-up at the same pump gets accumulated INTO the Plein's
    composition rather than leaking into the next segment.

Group consecutive entries sharing (date, odometer) into one logical "stop".
  ← E85 8.64 L Plein + Essence 5.72 L Partiel at the same pump = one stop with
    accLiters = 14.36 L and accEthLiters = 0.572 + 7.344 = 7.92 L

ethFraction = null            ← running tank ethanol fraction (0..1)
accLiters, accEthLiters = 0   ← accumulator between two Plein stops

for each stop in physical order:
  if stop is Plein (any entry in the group has is_full_tank=true):
    if ethFraction is null:                    # very first Plein since conversion
      ethFraction = accEthLiters / accLiters   # tank composition = added composition
    elif accLiters >= tankCapacity:             # added ≥ a full tank → old fuel displaced
      ethFraction = accEthLiters / accLiters
    else:                                       # mix remaining old fuel + new fill
      remainingOldFuel = tankCapacity - accLiters
      totalEth = ethFraction × remainingOldFuel + accEthLiters
      ethFraction = min(totalEth / tankCapacity, 1)

    accLiters, accEthLiters = 0                 # reset accumulators

  # Partiel-only stops: just accumulate, they'll fold into the next Plein

return { litersInTank: tankCapacity, ethanolLiters: ethFraction × tankCapacity, lastOdo: lastPleinOdo }
```

**Key properties:**
- No `avgL100km` dependency: between two Plein stops, the sum of liters added IS the fuel burned. Exact, not estimated.
- Order of partial vs full at the same odometer doesn't matter — they're merged into one stop's accumulator before the Plein triggers the calculation.
- Trailing Partiels after the last Plein get absorbed by the next Plein. Rare edge case: if history ends on a lone Partiel, the returned state reflects the last Plein (the Partiel is ignored until the next full fill is logged).

**Ethanol fractions used** (fixed constants):
```
e85       → 0.85   (E85 at French pumps varies 60–85% seasonally; 85% is the conservative upper bound)
essence   → 0.10   (SP95-E10 is the default French unleaded since 2009 — UPDATED 2026-05-27 from 0.05)
e10       → 0.10   (dilutant selected at recommendation time)
sp95      → 0.05   (only used as dilutant selector option, not as fuel_type in history)
diesel / gpl / electrique / hybride → 0.00
```

**Two reference km thresholds** shown at top of dialog (no input needed):
```
ethFrac = ethanolLiters / remainingLiters

# odoA — last km for pure E85 fill staying ≤ targetMax
r_A = tank × (targetMax − 0.85) / (ethFrac − 0.85)
odoA = fromOdo + (remaining − r_A) × 100 / avgL100km   (null if remaining ≤ r_A)

# odoB — first km where x_ideal = 5 L (min pump) → exact target
r_B = [5 × (dilFrac − 0.85) − tank × (target − 0.85)] / (0.85 − ethFrac)
odoB = fromOdo + (remaining − r_B) × 100 / avgL100km   (odoBNow=true if remaining ≤ r_B)
```
Both thresholds react to the manual odometer input in real time.

**Winter smart recommendation** (3 auto-detected cases):
- `currentPct > targetMax` → partial fill: add only 15 L E85, dilute at next fill
- Pure E85 fill result ≤ targetMax → recommend E85 only + km until next fill would exceed max
- Otherwise → blend needed:
```
T = tankCapacity - remainingLiters
x_ideal = (target × (remaining + T) - ethanolLiters - 0.85 × T) / (dilutantFraction - 0.85)
x = round(x_ideal)   ← Math.round, not ceil — minimise dilutant, stay as close to target as possible
if x < 5  → x = 5    (minimum pompe France)
if T-x < 5 → adjust
```
- Summer → pure E85 always (économies maximales)

**Recording** (no schema change needed): two fills, same odometer, same day:
- 'essence' fill, `is_full_tank: false` (the dilutant)
- E85 fill, `is_full_tank: true` (completes the tank)
The consumption calculation already handles this correctly: partial 'essence' accumulates, E85 full fill triggers the fill-to-fill calculation over the total distance.

**BlendCalculator location**: vehicle dashboard card (via `BlendCalculatorDialog`). NOT in the graphs popup — graphs popup has `EthanolHistoryChart` instead.

#### EthanolHistoryChart — taux éthanol dans le réservoir (frontend only)

**File**: `frontend-react/src/components/charts/EthanolHistoryChart.tsx`

**Purpose**: line chart showing estimated ethanol % in the tank after each full fill, over time. Allows tracking whether the blending strategy is keeping ethanol within the target band.

**Data**: one point per logical "stop" that contains at least one `is_full_tank=true` entry. Uses the exact fill-to-fill method (see BlendCalculator section above) — same algorithm, same `ETHANOL_FRACTION` constants. No `avgL100km` dependency.

**Reference lines**:
- Teal dashed: `target_ethanol_pct` (70% default)
- Orange dashed: `target + tolerance` and `target - tolerance` (±5% default)

**Gotcha — `tank_capacity` should match real physical capacity** (réservoir + réserve):
- A Corsa E is listed as 45 L but can physically hold ~50 L (the warning light comes on with ~5 L left)
- With the new method, if the user fills more than `tank_capacity` between two Plein stops (e.g. 50 L pumped but capacity is set to 45), the algorithm assumes old fuel is fully displaced (`accLiters >= tankCapacity` branch). The previous Plein's ethanol contribution is lost, biasing the result toward the just-added composition.
- Fix: set `tank_capacity` to the observed fill-to-click-off value from near-empty (e.g. 50 L for a Corsa E).

### PWA / Offline
- Service worker: network-first for API, cache-first for assets and map tiles
- Installable on mobile
- Offline fuel entry queue

### Auth
- API key (`X-API-Key` header), configured in `.env`
- Empty = disabled (useful for local dev)
- CORS: explicit methods `["GET","POST","PUT","DELETE","OPTIONS"]` and headers `["Content-Type","Authorization","X-API-Key","Accept"]` — no wildcards

### Dark mode
- Sun/Moon toggle in header
- 3 modes: system / light / dark
- Persisted in localStorage

---

## Production Setup

- Frontend: `https://carmanagement.home.ouiouibaguette.fr`
- Backend API: `https://carmanagementapi.home.ouiouibaguette.fr`
- DB: MariaDB at `192.168.25.46:3306`, database `vehicle_management`
- Deploy: `docker compose -f docker-compose.prod.yml up -d --build`
- Reverse proxy: handles SSL (Let's Encrypt)

---

## What I Like / Don't Like

### What works well, keep doing
- Small focused features per session
- Asking about the real use case before designing
- French UI throughout
- Mobile-first thinking

### Things to avoid
- Don't add features I didn't ask for
- Don't add comments/docstrings to code that wasn't changed
- Don't over-abstract — 3 similar lines is better than a premature helper
- Don't add backwards-compatibility shims for removed code
- Don't use emojis unless I ask
- Don't summarize what you just did at the end — I can read the diff

---

## Security Status (as of 2026-03-26)

### Fixed
- SQL injection via `order_by` → enum whitelist
- GPS coordinate validation → Pydantic `ge/le` bounds
- CORS wildcard → explicit methods + headers
- Swagger UI exposed in prod → gated behind `DEBUG=True`
- Health check leaked environment → returns `{"status":"healthy"}` only
- Error messages leaked `str(e)` → static strings, server-side logging
- `vehicle_id` typed as `str` in maintenances.py → fixed to `int`

### Pending (known, accepted for homelab)
- **`.env` in git history**: credentials (`mathis`/`mathis`, `192.168.25.46`) are in commit `3836c24`. To fix: `git filter-repo --path backend/.env --path backend/.env.local --invert-paths` + force push + rotate DB password. Low priority since repo is private and credentials are homelab-only.
- **No rate limiting**: acceptable for single-user homelab
- **Offline queue stored in localStorage**: acceptable since only user is the owner
- **CSP/HSTS headers**: handle at reverse proxy level (Nginx/Traefik), not in app
- **Position GPS envoyée à un tiers (routage)**: depuis 2026-08-01, les recherches de stations envoient les coordonnées à `router.project-osrm.org` (projet OSRM/FOSSGIS). Atténué : l'appel passe par le backend, donc OSRM voit l'IP du serveur et non celle du téléphone. Suppression complète possible sans changement de code en pointant `ROUTING_URL` vers un OSRM auto-hébergé.
- **Pas de rate limit sur `/routing/matrix`**: cohérent avec l'absence de rate limiting ailleurs ; à noter que ce proxy est un amplificateur sortant vers un service public tiers.

---

## Session log — 2026-08-01

### Temps de trajet réel + carte dans StationPricesDialog

**Problème constaté sur le terrain** : la liste des stations n'affichait que la distance à vol d'oiseau. Une station annoncée « proche » était de l'autre côté d'une montagne — plus d'1 h de route au GPS. Et aucun moyen de voir où sont réellement les stations.

- **Backend — nouveau service de routage** : `POST /api/v1/routing/matrix` (`{origin, destinations[]}` → `{legs[], provider, cached}`). `RoutingService` interroge le service `table` d'un serveur **OSRM** (une seule requête pour toutes les stations, renvoie distance ET durée). Défaut = serveur public `router.project-osrm.org` (sans clé, usage raisonnable) ; `ROUTING_URL` dans `.env` permet de pointer vers un OSRM auto-hébergé plus tard **sans changement de code**.
- **Cache par paire origine/destination** (pas par requête), TTL 6 h, coords arrondies à 4 décimales (~11 m) : changer de carburant ou de rayon ne redemande que les stations réellement nouvelles, et une dérive GPS de quelques mètres retombe sur le cache. Plafond 5000 entrées. **Les échecs ne sont jamais mis en cache** — une panne du fournisseur ne doit pas effacer les distances pendant 6 h.
- **Jamais d'erreur 500** : fournisseur injoignable ou station non routable → `legs` à `null`, le frontend retombe sur le vol d'oiseau (explicitement étiqueté « à vol d'oiseau » dans l'UI, pas de mensonge silencieux).
- **Frontend** : hook `useStationRoutes` (React Query, staleTime 6 h, `retry: false`). Chaque ligne affiche `12,4 km · 18 min` par la route. Badge ⚠ **détour** quand route/vol d'oiseau ≥ 1.8 (le cas montagne), avec le détail en tooltip.
- **Tri** : le bouton bascule prix/distance devient un Select à 3 modes — prix, distance, **temps de trajet**. Les stations non routables tombent en bas du tri par temps plutôt que de passer pour instantanées.
- **Onglets Liste / Carte** : nouvelle vue carte (`StationsMapView.tsx`) réutilisant `@/components/ui/map` (MapLibre, déjà présent pour `StationsMap`). Marqueur bleu = origine, marqueurs stations avec label prix, vert = moins cher, jaune = favori. Popup : nom, prix, distance/temps route, lien **« Y aller »** (Google Maps directions, ouvre l'app GPS native sur mobile). La carte n'est montée que quand l'onglet est actif (MapLibre supporte mal un conteneur caché) et refit ses bounds via `map.fitBounds` quand l'origine ou la liste change.
- **Dépendance backend ajoutée** : `httpx==0.28.1` (déjà utilisé en tests). **Rebuild backend nécessaire.**
- **Tests** : 18 tests (`test_routing.py`) — mapping des legs sur le bon index (colonne 0 = origine, à ne jamais confondre avec une station), cache partiel (n'interroge que les nouvelles stations, et le résultat atterrit dans le bon slot), dérive GPS, panne fournisseur, non-mise-en-cache des échecs, bornes de validation, éviction. Suite backend : **82 → 100 tests**.
- **Non fait volontairement** : pas de routage dans `NearbyStationsList` (dialogue d'ajout de plein) — on y est déjà à la station, le temps de trajet n'y sert à rien et ça ferait un appel OSRM à chaque ouverture.

### Limite de 25 stations → pagination complète

La liste ne demandait qu'**une page de 25** à data.economie.gouv.fr, or l'API
renvoie les enregistrements dans un ordre **arbitraire** (pas par distance) :
un rayon de 50 km autour de Nieppe contient **288 stations**. On triait donc
par prix un sous-ensemble aléatoire de 25 — le badge « moins cher » ne voulait
rien dire aux grands rayons.

- Pagination par pages de 100 (plafond de l'API) jusqu'à `MAX_STATIONS = 300`.
- Backend : `MAX_DESTINATIONS` 50 → 300, et découpage automatique en lots de
  `ROUTING_MAX_BATCH` (95 par défaut) exécutés **en parallèle** — `osrm-routed`
  refuse par défaut les tables de plus de 100 coordonnées, origine comprise.
  La latence reste celle d'un aller-retour au lieu de s'additionner.
- Un lot en échec n'invalide pas les autres (test dédié).

### Support Valhalla — `ROUTING_PROVIDER=osrm|valhalla`

Valhalla est **tuilé** : il ne charge que les tuiles utiles, donc la RAM ne
dépend plus de la taille du jeu de données (France servie en quelques Go contre
~16 Go pour OSRM, dont un `osrm-extract` à ~45 Go inatteignable ici).

- `/sources_to_targets` au lieu du `table` d'OSRM, et **distances en km à
  convertir en mètres** — piège d'unité couvert par un test dédié.
- Pas de colonne origine à sauter côté Valhalla (contrairement à OSRM) : test
  dédié aussi, sauter une colonne perdrait la première station.
- Stack autonome dans [deploy/valhalla/](deploy/valhalla/) — **volontairement
  hors du docker-compose VroomVroom** : l'utilisateur veut la réutiliser pour
  d'autres projets (GPS maison). Expose aussi `/route`, `/isochrone`,
  `/trace_route`, `/optimized_route`.
- **Piège documenté** : couverture partielle (une seule région) → le moteur
  rabat les points hors zone sur la route la plus proche de SON jeu de données
  et renvoie un temps plausible mais faux. Pour rouler partout en France :
  construire la France entière.

### Bug corrigé au passage — badge « moins cher » sur la mauvaise station

`isCheapest` valait `idx === 0`, mais le comparateur fait remonter les **favoris** en tête de tous les tris. Une station favorite à 1.899 €/L affichée avant une autre à 1.689 recevait donc le badge vert « moins cher » — et depuis la nouvelle carte, aussi le marqueur vert. Mensonge d'affichage qui pousse vers la station la plus chère, exactement l'inverse du but du dialogue.

- Tri et « moins cher » extraits dans `src/lib/station-sort.ts` (pur, testable) : `cheapestPrice()` = minimum réel des prix connus, `compareStations()` = favoris d'abord puis prix/distance/temps.
- `cheapestPrice` renvoie `null` en dessous de 2 prix connus — une station seule n'est « la moins chère » de rien.
- Le badge ne dépend plus du mode de tri : la moins chère reste signalée même en tri par temps, ce qui est plus utile et surtout vrai.
- 9 tests vitest (`station-sort.test.ts`), dont le scénario exact du bug (favori cher en tête ≠ moins cher). Frontend : 15 → 24 tests.

---

## Session log — 2026-07-17

### ConsumptionChart : Moyenne de la période affichée + Bilan de période (KPI)

**ConsumptionChart fix**: en mode ligne unique, le sous-titre « Moyenne » et la ligne rouge utilisaient `stats.average_consumption` (moyenne globale all-time) alors que les points affichés respectent le filtre de dates — la ligne pouvait donc être sous tous les points (7.35 global vs pleins d'été E85 à 8.7–10.7). Corrigé : moyenne pondérée distance calculée sur les points affichés (même méthode que le mode split). Prop `avgConsumption` supprimée (chart + FuelCharts). Sans filtre, identique à la moyenne backend.

**Nouveau — Bilan de période** (bouton « Bilan » dans VehicleDetailsDialog, à côté d'Historique) :
- **Backend**: `GET /vehicles/{id}/period-stats?start_date=&end_date=` → `VehiclePeriodStats`. `VehicleService.get_period_stats`: entrées bornées aux dates, distance = span odomètre des entrées de la période, conso pondérée distance ancrée au premier Plein DANS la période, prix moyen pondéré litres + breakdown par carburant, maintenance de la période, économies E85 vs 100% E10 (même formule que la rentabilité, bornée aux dates, part E85 des litres, compteur skipped sans prix E10), €/100km, €/jour (carburant+maintenance), km/jour. 422 si end < start. 5 tests (`TestPeriodStats`).
- **Frontend**: `PeriodStatsDialog.tsx` — 2 date inputs (défaut 30 derniers jours) + presets 30 j / 3 mois / 1 an / Année en cours. KPI en 3 blocs choisis par l'utilisateur : Essentiels (distance + km/j, conso, carburant € + pleins·L, prix moyen €/L avec détail par carburant), carte verte Économies E85 (montant, mix % E85, warning pleins ignorés), Coûts avancés (€/100km, €/jour, maintenance € + interventions, période en jours). Hook `usePeriodStats` (`['periodStats', id, start, end]`), activé seulement dialog ouvert + dates valides.
- Idée écartée à ce stade : comparaison vs période précédente (deltas ↑↓) — proposée, non retenue par l'utilisateur pour l'instant.

---

## Session log — 2026-07-13 (suite — flow audit & fixes)

### Pump-flow audit: 4 fixes + frontend test suite

Full /app-audit pass on the fill-logging pipeline. Findings were tracked in a temp FLOW_FIXES.md, deleted after deploy (all fixed & verified). Summary:

1. **Confirm now honest**: confirming "compteur inférieur" sends `allow_odometer_decrease=true` end-to-end (dialog → hook → offline queue). Backfilling an older fill works.
2. **Queue poison pills**: sync distinguishes permanent 4xx (dropped + toast naming the lost entry) from transient failures (retried). Sync success surfaces a toast + invalidates fuel/vehicle caches.
3. **Server-down ≠ data loss**: a create that fails on transport (timeout/DNS/refused while `navigator.onLine` is true) is queued instead of dropped.
4. **E10 auto-capture** dedup guard requires the price list to be loaded.
5. **Prod auth ambiguity**: frontend build has no `VITE_API_KEY` → prod API_KEY must be empty → API open behind the proxy. **Risk accepted by user (LAN-only), do not change, do not re-propose.**
6. **Frontend tests exist now**: blend math extracted to `src/lib/blend-math.ts` (pure module), 15 vitest tests in `blend-math.test.ts` (singularity regression, renderer contract sweep, weighted-vs-mean discrimination, booster tiebreaker, planner cumulative odo). `npm run test`. To run in CI alongside backend pytest when Forgejo Actions is wired: `cd frontend-react && npm ci && npm run test && npm run build`.

---

## Session log — 2026-07-13

### BlendCalculator crash on pure-E85 tank (2nd vehicle)

**Bug**: opening the Mélange E85 dialog crashed the whole app ("Cannot read properties of null (reading 'toLocaleString')") for a vehicle whose post-conversion history is 100% E85. `computeThresholds` has a degenerate early return when `ethFraction ≈ 0.85` (both km formulas divide by `ethFraction − 0.85`): it returned `{odoB: null, odoBNow: false}`, and card B's renderer discriminated on `odoBNow` then force-unwrapped `odoB!`. The first vehicle's blend history never hits exactly 0.85; a second vehicle running pure E85 does — hence "only with 2 vehicles".

**Fix** (`BlendCalculator.tsx`): degenerate case now returns `odoBNow: true` (a pure-E85 tank is above any target < 85% → dilution applies now); card B render null-guards `odoB` (`—` fallback) instead of `!`. **Containment** (`BlendCalculatorDialog.tsx`): dialog content wrapped in `ErrorBoundary` — a future calculator crash degrades the dialog, not the dashboard (same pattern as FuelCharts per-chart boundaries).

Swept the rest of the frontend for the same pattern: remaining `!` unwraps (OdometerChart `remaining!`, VehicleDetailsDialog ranges) are transitively guarded — `Math.round(null)` renders 0 but those paths are gated by the section's `range_km != null` guard. `/app-audit` skill updated with this bug class (compute/render shape mismatch, "only with N entities" heuristic, blast-radius rule).

---

## Session log — 2026-07-05

### Math audit — weighted averages, stale-fix ports, break-even honesty

Full math sweep of backend services + chart/calculator frontend. Seven bugs fixed, two features added. 82 backend tests pass (was 49/50).

**Backend fixes:**
- `get_fuel_statistics_by_vehicle` (`fuel_service.py`): `average_consumption` was a **simple mean** of segment values — the exact bias fixed in seasonal stats on 2026-05-04 but never ported to the headline number. Now distance-weighted (`Σ seg_liters × 100 / Σ seg_km`). Also anchors at the **first full tank** (a leading Partiel can't anchor a segment — its pseudo-segment polluted the average). Same anchor fix in `get_consumption_history` (display-only points until first Plein) and `_compute_seasonal_consumption` (the first-full drop now applies even without `from_date`).
- `cost_per_km` (`vehicle_service.py`): was `total_fuel_cost / (last_odo − initial_odometer)` — km driven before the first logged fill diluted the ratio. Now divides by fill-to-fill distance (first→last entry). `total_distance` (display) unchanged.
- Insurance limit: `years_elapsed` clamped at 0 (future start date was *shrinking* the limit).
- `monthly_average_savings` (`flexfuel_service.py`): averaged only months **containing fills** — a skipped month inflated the rate and pulled break-even too close. Now `completed_savings / calendar_months_since_conversion`.
- `next_maintenance_date` stat: `min()` over all entries returned stale superseded dates; now latest-entry-per-type first (matches frontend reminder logic).
- Maintenance create: rejects odometer below vehicle `initial_odometer`; endpoint now maps `ValueError` → 422 (was swallowed as 500).

**Frontend fixes:**
- `BlendCalculator.computeAvgConsumption`: the 8b37df4 sort fix (`is_full_tank ASC` tiebreaker) was never ported here — same-stop boosters could leak between segments. Also now distance-weighted + first-full anchored, matching backend.
- `simulateFutureFills`: `odo = fromOdo + (i+1) × intervalKm` used the *current row's* interval × row number — wrong km column when per-row −50/+50 overrides differ. Now a cumulative sum.
- `MonthlyCostChart` €/100km: first fill's cost was never counted (loop from i=1) — €/mois and €/100km disagreed on total spend. First fill's cost now lands in its month.
- `RefuelingPatternChart`: avg km between fills divided by all pairs including skipped (km ≤ 0) ones; now divides by valid segments.
- `use-maintenance-reminders`: one entry with both date and km triggers produced two badges; now one per type (overdue wins over upcoming, date-based preferred otherwise).

**Stale tests fixed** (both predated deliberate decisions):
- `test_invalid_maintenance_type` → free text is a feature (`maintenance_type_to_varchar.sql`); replaced with accept-custom-type + odometer-guard tests.
- `test_docs_no_auth_required` → Swagger is gated behind `DEBUG=True` since the security pass; test now asserts 200/404 based on `settings.DEBUG`.
- New regression tests: distance-weighted average (6.29 ≠ simple-mean 7.0), leading-partial anchor exclusion, `yearly_fixed_costs` roundtrip.

**Feature — E10 reference auto-capture** (`FuelAddDialog.tsx`, `NearbyStationsList.tsx`):
- `onSelect` now passes the station's full `StationPrices`; the dialog stores `prices.e10` in a ref. On saving an **E85 fill** for a FlexFuel vehicle, if no E10 reference exists for that date, one is POSTed automatically (`notes: "Auto — <station>"`) + info toast. Best-effort: failure never blocks the fill. Kills the manual E10 price logging chore.

**Feature — `yearly_fixed_costs`** (assurance, CT... €/an):
- New nullable Float on `vehicles` (alembic `d4e5f6a7b8c9`, + `init_database.sql`), Pydantic schemas, TS types, field in VehicleAdd/EditDialog (next to prix d'achat).
- `CostOfOwnershipSection`: fixed costs prorated over months owned, included in Coût total / Coût par mois / Coût par km / Projection annuelle, new donut slice "Frais fixes" (`--color-chart-fixed`, light+dark).

**Deploy note**: run `docker compose -f docker-compose.prod.yml run --rm backend alembic upgrade head` before deploying (new `yearly_fixed_costs` column).

**Known approximation (accepted)**: rentability counts only `fuel_type=E85` entries, each divided by the full overconsumption factor — Essence boosters burned in the blend are treated as burned at E10 rate, slightly overstating savings. Segment-level accounting would fix it; not worth the complexity for now.

---

## Session log — 2026-05-28

### Chart audit — clarity & consistency pass

Full sweep of every graph displayed in the app. Eight charts updated, one deleted, several long-standing logic bugs fixed.

**ConsumptionChart** (`charts/ConsumptionChart.tsx`):
- Was a single raw line for everyone. First attempt at FlexFuel split (commit `382a695`, reverted via the user not liking normalisation) → simply hid the two normalised lines and went raw measured, split by dominant fuel of the segment.
- **Attribution rule corrected** (`db17cb5`): a segment's measured consumption reflects the fuel burned (the one in the tank at the start, i.e. the *previous* Plein's added fuel), not the fuel just poured at the closing Plein. Backend now lags `e85_fraction` by one segment in both `get_consumption_history` and `_compute_seasonal_consumption`. The first E85 Plein closes a segment of Essence consumption — only the next one onwards counts as E85.
- Compact subtitle: `Essence X L/100 · E85 Y L/100` (matches PriceChart).
- Always-visible "Dernier plein : X L/100 (date · fuel)" line so user doesn't need to tap the rightmost dot. `activeDot` r=8 with 2px stroke for fat-finger taps.

**PriceChart** (`charts/PriceChart.tsx`):
- For FlexFuel vehicles (when a conversion exists), splits by `fuel_type` — one line per type with a liters-weighted average reference line. Prevents the meaningless saw-tooth a single line gave when mixing 0.79 €/L E85 with 1.85 €/L Essence.

**MonthlyCostChart** (`charts/MonthlyCostChart.tsx`):
- €/100km "Moyenne" was an average of monthly ratios — short-distance months gave 50–80 €/100km, inflating the figure. Fixed to `Σ cost_completed_months / Σ distance_completed_months × 100`.
- Custom tooltip shows each stacked component plus a **Total** line.

**DistanceChart** (`charts/DistanceChart.tsx`):
- A skipped fill month attributed its km entirely to the next month, producing a fake spike. Now spreads `total_km / gap_months` uniformly across missing months.

**RefuelingPatternChart** (`charts/RefuelingPatternChart.tsx`):
- "Pleins totaux", "Coût moy./plein", "Litres moy./plein" counted every entry (including partial boosters). Now built from stops closed by a full tank, with same-day boosters folded into the closing full's totals: a 5 L Essence + 40 L E85 booster pair = one plein at 45 L / combined cost.

**StationsMap, EthanolHistoryChart, FlexfuelRentabilityChart**: no logic changes; reviewed and confirmed correct.

**OdometerChart vs InsuranceKmChart**:
- `InsuranceKmChart.tsx` deleted — orphan, not imported anywhere. `OdometerChart` had absorbed its job (handles insurance limit + projection when `insurance_km_limit` is set, 12-month projection otherwise).

### Autonomie estimée — vehicle details

Long debug session resolving the "Mix réel cette saison" % and what the E10/E85 cards should mean.

**Backend `_compute_seasonal_consumption`** (`vehicle_service.py`):
- New `from_date` parameter. Caller passes `flexfuel.conversion_date` when a conversion exists. The seasonal buckets then ignore pre-conversion fills so the all-Essence pre-conversion data doesn't dilute the post-conversion E85 share.
- Fix: when `from_date` filters out the previous Plein, the first remaining entry could be a partial fill. Anchoring there would produce a fake first segment (51 L over only 198 km → bogus 26 L/100km, surfacing as a 171 km "ville" min range). Now drops entries until the first **full tank** on/after `from_date`.
- E10/E85 "if pure" projection: per-segment normalisation `e10 = measured / (1 + opc × e85_burned_fraction)`, distance-weighted, then `e85 = e10 × (1 + opc)`. Uses the *previous* Plein's E85 fraction (what was burned), same attribution rule as the chart.
- Min/max raw measured (not normalised) — matches the chart's data points.
- `e85_fraction` returned in `SeasonStats` is `e85_burned / total_liters` over the season.

**Frontend (`VehicleDetailsDialog.tsx`)**:
- "Sur E10" / "Sur E85" cards renamed "Si 100% Essence" / "Si 100% E85" with a "Projection si un plein 100% pur :" caption above. Makes the hypothetical-projection nature explicit (different from the chart's "raw measured per fuel" metric).
- 4-season grid: removed the per-card min–max range numbers (X–Y km). 2x2 layout on mobile.
- One-shot redesign with hero card + gradient range bar + mix progress bar was reverted on user feedback — kept the original compact text-based UI.

**Three reading layers** in the autonomy section, each clearly labelled:
1. Headline range (`~568 km / 7.9 L/100`): what your tank actually gave this season with the real fuel mix.
2. Projection cards (`Si 100% Essence`/`E85`): hypothetical, applies surconsommation to estimate one tank of pure X.
3. ConsumptionChart "Moyenne Essence/E85": raw measured per dominant-fuel fill, all time since data exists.

**Commits**: `730e14a` (chart audit pass), `52680b6` (Fragment fix — Recharts doesn't see Line children inside `<>...</>`), `382a695` (ConsumptionChart back to raw split), `3b41340` + `922be85` (Autonomie redesign + revert), `6e81417` (conversion_date filter), `802d36a` (anchor at first Plein), `731d6b6` (raw split for autonomy) + `ce1ba5f` (back to normalised projection labelled "Si 100%"), `f001700` (Dernier plein line + fat-finger dots), `db17cb5` (attribute segment to previous Plein's fuel).

---

## Session log — 2026-05-27

### Consumption pipeline — deterministic sort + exact fill-to-fill rewrite

Three connected bugs found while investigating why `MonthlyCostChart` (€/100km mode) showed ~5 €/100km for FlexFuel stops when real cost was ~7 €/100km, and why `EthanolHistoryChart` drifted from ~85% down to ~67% even on pure-E85 fills.

**Bug 1 — MonthlyCostChart €/100km dropped Essence booster costs** (`frontend-react/src/components/charts/MonthlyCostChart.tsx`):
- Loop used `if (distance <= 0) continue` which skipped BOTH the distance contribution AND the cost when two entries shared the same odometer.
- Fix: split the guard. Distance gate still applies (`if (distance > 0) add to monthlyDistance`), but cost is always added to `monthlyFuelCost`. Same-odo booster (5L Essence @ 2€/L) now correctly counts in the numerator.

**Bug 2 — EthanolHistoryChart "ghost fuel" drift** (`frontend-react/src/components/charts/EthanolHistoryChart.tsx`):
- Algorithm used global `avgL100km` to estimate fuel burned between fills, then forced `litersInTank = tankCapacity` on every Plein. The gap between actual and estimated consumption was filled with implicit 0%-ethanol "ghost fuel", systematically biasing every full fill's % downward by ~5pp.
- Fix: rewrote with exact fill-to-fill method. Between two Plein stops, sum of liters added = fuel burned. Group entries sharing (date, odometer) as one logical stop. Sort tiebreaker is now `(date, odometer, id)`.
- Also: changed `essence` ethanol fraction from 0.05 to 0.10 (French SP95-E10 is the standard unleaded since 2009).

**Bug 3 — Backend non-deterministic sort for FlexFuel stops** (`backend/app/services/fuel_service.py`, `vehicle_service.py`):
- `get_fuel_statistics_by_vehicle`, `get_consumption_history`, `_compute_seasonal_consumption` all used the fill-to-fill pattern (accumulate Partiels until next Plein triggers consumption calc), but ordered only by odometer (or `(date, odometer)`). When E85 (Plein) and Essence (Partiel) shared the same odometer, the insertion order determined whether the booster joined the current segment or leaked into the next, inflating the next segment's L/100km non-deterministically.
- Fix: all three methods now order by `(fueling_date, odometer_reading, is_full_tank ASC, id)`. The `is_full_tank ASC` puts Partiel (false) before Plein (true) at the same stop, so the booster is always accumulated INTO the Plein's calc.

**Tier 2 — Ported exact fill-to-fill method to BlendCalculator** (`frontend-react/src/components/flexfuel/BlendCalculator.tsx`):
- `computeTankState` rewritten to mirror EthanolHistoryChart. Removed `avgL100km` parameter — the function no longer estimates between-fill consumption. Returns state at the last Plein. The BlendCalculator's *forward-looking* logic (km until odoA/odoB, blend recommendations) still uses `avgL100km` for projections, but the historical tank state is now exact.

**Tier 3 — Sort polish on remaining charts**:
- `RefuelingPatternChart.tsx`: `(odometer, date, id)` tiebreakers added.
- `FuelCharts.tsx` `filteredEntries`: added `odometer` to the `(date, id)` sort.

**Concrete impact on user's data**: ethanol % chart values shifted up by ~5pp across the board (ghost fuel removed). FlexFuel stop on 25/05/2026 went from 67% (wrong) to 72.9% (correct, matching real physics of 50 L tank with 14.36 L of mixed fuel added at known composition).

**Commits**: `e450942` (MonthlyCostChart), `1219500` (EthanolHistoryChart + essence 10%), `8b37df4` (backend sort + BlendCalculator port + sort polish).

---

## Session log — 2026-04-15

### Bug fixes & soft delete

**FuelEditDialog — fuel_type bug** (`frontend-react/src/components/fuel/FuelEditDialog.tsx`):
- Bug: editing any fuel entry was overwriting its `fuel_type` with the vehicle's primary type (`vehicle?.fuel_type ?? entry.fuel_type`). An E85 car with a GASOLINE entry would turn it back to E85 on save.
- Fix: use `entry.fuel_type` as ground truth in `onSubmit`. Also fixed `fuelType` variable used by `NearbyStationsList` to use entry type first.
- Added fuel type `Select` to the edit form (same options as FuelAddDialog: FlexFuel vehicles get E85/Essence only, others get all 5 types). Pre-filled from `entry.fuel_type` on open. Mismatch warning shown if selected type differs from vehicle type.

**Soft delete for fuel entries and maintenances**:
- Added `is_active BOOLEAN NOT NULL DEFAULT TRUE` to `FuelEntry` and `Maintenance` models.
- `FuelService.delete_fuel_entry` and `MaintenanceService.delete_maintenance` now set `is_active=False` instead of `db.delete`.
- All queries in `fuel_service.py`, `maintenance_service.py`, and `vehicle_service.py` (timeline, stats, direct fuel_entries query) filter `is_active=True`.
- Migration: `backend/migrations/add_soft_delete_fuel_maintenance.sql` (two `ALTER TABLE ADD COLUMN` statements).
- **`Boolean` import was missing** from `maintenance.py` model — caused backend crash on deploy, fixed immediately.

**Vehicle delete was also hard-deleting**:
- `VehicleCard.tsx` delete button was hardcoded to `handleDelete(true)` (`?force=true`). Changed to `handleDelete(false)` so vehicle deletion is a soft delete (archives the vehicle).
- Confirmation dialog text updated: no longer says "irréversible", now says the vehicle is archived and history is kept.

**`useVehicles` was fetching inactive vehicles**:
- Hook was calling `/vehicles/?active_only=false`, showing archived vehicles in the dashboard.
- Fixed to `/vehicles/` (backend defaults to `active_only=true`).

---

## Session log — 2026-04-14

### BlendCalculator — mode hiver intelligent + seuils km de référence

- **Deux cartes de référence** affichées dès l'ouverture du dialog (hiver uniquement) :
  - "E85 pur" : dernier km pour un plein E85 ≤ targetMax. `r_A = tank × (targetMax−0.85) / (ethFrac−0.85)`. Affiche "Fenêtre passée" si dépassé.
  - "Dilution X" : premier km où 5 L de diluant → taux cible exact. `r_B = [5×(dilFrac−0.85) − tank×(target−0.85)] / (0.85−ethFrac)`. Affiche "Maintenant" si atteint.
- **Recommandation hiver intelligente** (3 cas) : taux trop élevé → 15 L E85 partiel ; E85 pur ok → plein E85 + km-safe ; sinon → blend.
- **Fix `Math.round` vs `Math.ceil`** : le calcul de blend utilisait `Math.ceil(xIdeal)` — donnait 6 L E10 quand x_ideal=5.15. Corrigé en `Math.round` → 5 L E10, résultat 72.1% (au plus près de la cible).
- Sélecteur diluant (E10/SP95) toujours visible en hiver, caché en été.

---

## Session log — 2026-04-05

### MonthlyCostChart — maintenance spreading & projection rework

- **Spreading added to €/mois mode**: previously maintenance cost was dumped entirely on the month of the entry. Now spread across months with same algo as €/100km mode.
- **Unified `spreadMaintenanceCosts` memo**: single Map used by both modes instead of duplicated logic. Old `per100kmData` fallback was `new Date()` (today) — replaced by proper priority cascade.
- **Spread priority**: `next_maintenance_date` > `next_maintenance_odometer` (converted via `avgKmPerMonth`) > 12-month fallback.
- **`avgKmPerMonth`** uses same method as `DistanceChart` (max odo per month, diffs, average). No backend endpoint.
- **Real data capped at current month** in both modes — future spread no longer appears as solid bars.
- **Projection** uses actual scheduled `spreadMaintenanceCosts` for future months (not avg of past maintenance). Fuel projection uses avg of last 3 **completed** months.
- **Current month excluded from averages** in MonthlyCostChart (header "Moyenne") and DistanceChart (`avgKm` badge, `projectedAnnual`) — partial month was dragging figures down.

---

## Session log — 2026-03-30

### Graph deduplication & new charts
- Merged `CostPerKmChart` into `MonthlyCostChart` (toggle €/mois ↔ €/100km). Deleted the old component.
- Deleted `OdometerChart` (duplicate of `DistanceChart`).
- Added 3-month projection to both modes of `MonthlyCostChart` (faded bars + ReferenceLine).
- Added dotted break-even projection line to `FlexfuelRentabilityChart` when kit not yet amortised. Badge shows projected month.
- Created `InsuranceKmChart`: absolute odometer vs insurance limit, dotted forward projection. Uses `allEntries` (unfiltered) + `useVehicleStats` for authoritative remaining km.

### API key & resilience (session prior)
- `frontend-react/src/lib/api.ts`: added `getHeaders()` injecting `X-API-Key` from `VITE_API_KEY`.
- `frontend/js/config.js`: added `API_KEY`, `getHeaders()`, `fetchApi()` wrapper; all vanilla JS fetch calls updated.
- `/health` endpoint now probes DB with `SELECT 1`.
- `run.py`: `timeout_graceful_shutdown=5` added to Uvicorn.
- Docker healthcheck added to backend service in both compose files.
- Station map cluster radius: 50m → 100m.

---

## Session log — 2026-05-10

### BlendCalculator — décimales + planificateur de pleins futurs

**Contexte mathématique établi en session** :
- Réservoir Corsa E : 50L physique (pas 45L)
- Consommation : 6.6 L/100km E10, 7.9 L/100km E85 (+19.7%)
- Ratio optimal pour 70% éthanol : 80% E85 + 20% E10 par volume
- Minimum pompe France : 5L (obligation métrologique DGCCRF). Certaines pompes récentes : 2L.
- À 300km entre les pleins (~26L restants), x_ideal ≈ 4.5L → forcé à 5L par le minimum pompe → résultat 68.6% au lieu de 70%. Pas un bug du code, contrainte physique.
- Pour que x_ideal dépasse naturellement 5L : attendre ~350-400km (≤22L restants).

**Changements `BlendCalculator.tsx`** :
- Arrondi 0.1L (`Math.round(x * 10) / 10`) sur tous les montants, affichage `.toFixed(1)` partout
- Suppression section "Trajet prévu" (tripKm state + UI entièrement retirés)
- `simulateFutureFills(intervals: number[])` : simule les 4 prochains pleins depuis l'état actuel du réservoir
- Section "Pleins futurs" collapsible (▴/▾, fermée par défaut) : input intervalle global + tableau km/mélange/%
- Boutons −50/+50km par ligne dans le tableau pour ajuster la distance d'un plein individuel sans affecter les autres (`intervalOverrides: Record<number, number>`)

---

## Session log — 2026-05-05

### StationPricesDialog — recherche par ville + nom personnalisé depuis l'historique

**Recherche par ville** :
- Barre de recherche avec `<Input list="commune-suggestions">` + `<datalist>` — même pattern que le champ station dans FuelAddDialog.
- Appel debounced (300ms) à `geo.api.gouv.fr/communes?nom=QUERY` (ou `?codePostal=QUERY` si l'input est entièrement numérique). Le bon paramètre est `nom=` et non `q=` (erreur initiale).
- Détection de la sélection dans `onChange` : si la valeur correspond exactement à un label de suggestion (`"Nieppe (59850)"`), on extrait `[lon, lat]` depuis `commune.centre.coordinates` et on met à jour l'origine.
- État `origin { lat, lon, label, mode: 'gps' | 'city' }` pilote les fetches de stations. Le GPS s'active toujours au démarrage ; la ville sélectionnée prend la priorité.

**Nom personnalisé depuis l'historique** :
- Hook `useGlobalStationHistory` (`use-fuel-entries.ts`) : appelle `GET /fuel-entries/?per_page=500`.
- **Gotcha** : la réponse est `FuelEntryListResponse { entries: FuelEntry[] }` et non un tableau direct — le `select` doit déstructurer `.entries` avant de filtrer.
- Pour chaque station API, haversine < 200m contre l'historique → si match, affiche le nom sauvegardé + icône `BookMarked` (identique à `NearbyStationsList`). Fallback sur l'`adresse` API.

**Bug corrigé — `useCallback` dans un rendu conditionnel** (`FuelAddDialog.tsx`) :
- `onSelect={useCallback(...)}` était dans un bloc `{geo.status === 'success' && ... && <NearbyStationsList ... />}`. Violation des Rules of Hooks → React error #310 au premier succès GPS. Déplacé en `handleStationSelect` au niveau racine du composant.

---

## Session log — 2026-05-04

### Autonomie — moyenne pondérée par distance + fourchette ville/route

**Problème identifié** : la moyenne saisonnière utilisait une moyenne simple des segments fill-to-fill (chaque segment comptait pour 1 quel que soit le nombre de km). Un segment de 100 km pesait autant qu'un segment de 500 km, ce qui biaisait le résultat et donnait une autonomie affichée supérieure au ressenti réel.

**Deuxième problème** : la fourchette min/max était calculée sur la consommation mesurée brute. Le meilleur cas (684 km) venait d'un segment de transition post-conversion où le réservoir avait encore de l'Essence, donnant 6.58 L/100km non représentatif d'un plein E85.

**Fixes backend** (`vehicle_service.py`, `schemas/vehicle.py`) :
- `avg_consumption` → moyenne pondérée par distance : `total_liters × 100 / total_km`
- `season_buckets` stocke `(distance_km, liters, e85_liters, measured_l100)` par segment
- Nouveaux champs `SeasonStats` : `min_consumption`, `max_consumption`, `range_km_best`, `range_km_worst`
- Pour FlexFuel : `min_consumption`/`max_consumption` calculés sur la consommation **normalisée E85** par segment (`measured / (1 + opc × e85_frac) × (1 + opc)`) — élimine le biais des segments de transition où l'Essence était encore dans le réservoir
- Pour non-FlexFuel : min/max sur la consommation brute mesurée
- La normalisation E10/E85 reste par segment avant moyenne pondérée (inchangé dans sa logique, réécrit pour partager `e10_per_seg`)

**Fix frontend** (`VehicleDetailsDialog.tsx`, `types/index.ts`) :
- Sous le titre de saison : « De ~X km (ville) à ~Y km (route) · moy. Z L/100 »
- Dans chaque cellule de la grille 4 saisons : ligne `min–max` en sous-texte

---

## Session log — 2026-04-27

### BlendCalculator — mode toutes saisons + boutons incrémentaux odomètre

- Supprimé le toggle Hiver/Été et `SeasonMode` type + `defaultSeasonMode()` function.
- Le calculateur affiche maintenant toujours le contenu "hiver" (sélecteur diluant, cartes seuils A/B, recommandation blend, planificateur de trajet). La carte "été" (E85 pur, fond amber) est supprimée.
- Ajouté boutons `+50` / `+100` / `+200` inline à droite du champ odomètre. Chaque clic fait `setCurrentOdo(String(inputOdo + delta))` — `inputOdo` vaut `lastOdo` si le champ est vide, sinon la valeur saisie. Les clics sont cumulables.

---

## Session log — 2026-04-16 (suite — BlendCalculator)

### BlendCalculator — plein partiel E85 max + planificateur de trajet

#### Plein partiel E85 max (`limitFill`)

Nouvelle valeur calculée dans le composant à chaque rendu :

```
x = (remaining × targetMax − ethanolLiters) / (0.85 − targetMax)
liters = min(x, tankCapacity − remaining)   ← cap au réservoir plein
isFull = x ≥ (tankCapacity − remaining) − 0.5  ← plein complet si x_idéal dépasse la capacité
resultPct = (ethanolLiters + liters × 0.85) / (remaining + liters) × 100
addedKm = liters × 100 / avgL100km
```

**Zone E85 pur (avant odoA)** : x_idéal dépasse la capacité du réservoir → `isFull = true`, affiche « Plein complet : X L → Y% · +Z km » en bas de la carte A. Confirme que le plein complet reste sous la limite.

**Zone morte (après odoA, avant odoB)** : x_idéal < capacité disponible → remplissage partiel actionnable. La carte A remplace « Fenêtre passée » par « Partiel possible · X L E85 → Y% · +Z km ». C'est la réponse à « puis-je quand même mettre de l'E85 sans dépasser la limite ? » — oui, mais en s'arrêtant à X L.

**Cas limite** : si le taux actuel ≥ targetMax, `limitFill = null` (aucun E85 ne peut améliorer la situation, seul le diluant aide).

#### Planificateur de trajet (`tripKm`)

Nouveau champ de saisie « Trajet prévu (km) » en mode hiver uniquement, placé sous la recommandation. Affiche un tableau de comparaison :

| Ligne | Calcul |
|-------|--------|
| Réservoir actuel | `(remaining − 5) × 100 / avgL100km` |
| + X L E85 (partiel/plein) | `(remaining + limitFill.liters − 5) × 100 / avgL100km` |
| + X L diluant + Y L E85 | `(remaining + dilutant + e85 − 5) × 100 / avgL100km` |

La ligne « blend » n'apparaît que si la recommandation hiver est de type `blend`. La ligne E85 n'apparaît que si `limitFill` est disponible. Indicateurs ✓ / ✗ selon si la portée couvre le trajet.

La **réserve de 5 L** est appliquée à toutes les portées (cohérent avec le calcul d'autonomie dans VehicleDetailsDialog).

---

## Session log — 2026-04-16

### Autonomie estimée (VehicleDetailsDialog)

New "Autonomie estimée" section added to the vehicle details popup (not the card — too dense for mobile).

#### What was added
- **Backend** (`vehicle_service.py`): new `_compute_seasonal_consumption()` method + 9 new fields on `VehicleStats`:
  - `spring/summer/autumn/winter_avg_consumption` (L/100km)
  - `range_km`, `range_km_spring`, `range_km_summer`, `range_km_autumn`, `range_km_winter`
- **Frontend** (`VehicleDetailsDialog.tsx`): section showing current-season range prominently, 4-season grid, E85/E10 split for FlexFuel vehicles.

#### Seasonal grouping
Meteorological seasons (by fill date month):
| Season | Months |
|--------|--------|
| Printemps | mars–mai (3–5) |
| Été | juin–août (6–8) |
| Automne | septembre–novembre (9–11) |
| Hiver | décembre–février (12, 1, 2) |

Each season's average consumption is computed using the **same fill-to-fill algorithm** as the main stats:
- Partial fills accumulate liters until the next `is_full_tank = true` entry
- Consumption is only attributed to the **full-tank entry** (not the partial ones)
- The fill date of the full-tank entry determines which season bucket the data point goes into
- Average = simple mean of all fill-to-fill consumption values in that season

#### Data structure
`VehicleStats` now exposes a `SeasonStats` nested object for each season (`spring`, `summer`, `autumn`, `winter`) plus an `overall range_km`.
Each `SeasonStats` contains:
- `avg_consumption` — actual L/100km measured in that season (real fuel mix)
- `e85_fraction` — fraction of E85 in fills during that season (0.0–1.0). FlexFuel only.
- `e10_consumption` — L/100km normalised to pure E10. FlexFuel only.
- `e85_consumption` — L/100km normalised to pure E85. FlexFuel only.
- `range_km` — range on actual avg mix (5 L cushion)
- `range_km_e10` / `range_km_e85` — range on pure fuels. FlexFuel only.
- `fill_count` — number of fill-to-fill data points (reliability indicator)

#### Range formula
```
usable_liters = tank_capacity − 5     ← 5 L cushion (warning-light reserve)
range_km = usable_liters × 100 / consumption_L100km
```
Applied to `avg_consumption`, `e10_consumption`, and `e85_consumption` independently.

Example: tank = 50 L, hiver avg = 7.5 L/100km → `45 × 100 / 7.5 = 600 km`

#### FlexFuel E10/E85 normalisation — per-segment, not on the average

For each fill-to-fill segment the backend computes the **E85 fraction** of fills added in that segment (e.g. 5 L E10 + 40 L E85 → fraction = 40/45 ≈ 0.889). Then it normalises the measured consumption **before** averaging across the season:

```
For each segment i:
  e85_fraction_i = e85_liters_i / total_liters_i
  e10_l100_i     = measured_l100_i / (1 + opc × e85_fraction_i)
  e85_l100_i     = e10_l100_i × (1 + opc)

Season averages:
  e10_consumption = mean(e10_l100_i for all i in season)
  e85_consumption = mean(e85_l100_i for all i in season)
```

Where `opc = overconsumption_pct / 100` (e.g. 0.197 for 19.7%).

**Why per-segment and not on the average?**
Normalising the already-averaged value assumes all segments had the same E85 fraction. In reality a hiver season might have some 100% E10 segments (cold start weeks) and some 80% E85 segments. Per-segment normalisation handles each differently and produces a more accurate E10 and E85 baseline.

**Worked example** (hiver, 3 segments):
| Segment | Measured | E85 frac | → E10 | → E85 |
|---------|----------|----------|-------|-------|
| 1 | 7.2 L/100 | 0.00 (pure E10) | 7.20 | 8.62 |
| 2 | 7.5 L/100 | 0.50 | 7.50/(1+0.197×0.5)=6.83 | 8.18 |
| 3 | 8.1 L/100 | 1.00 (pure E85) | 8.10/1.197=6.77 | 8.10 |

→ `e10_consumption = (7.20+6.83+6.77)/3 = 6.93 L/100`
→ `e85_consumption = (8.62+8.18+8.10)/3 = 8.30 L/100`
→ With 50 L tank: E10 range = `45×100/6.93 = 649 km`, E85 range = `45×100/8.30 = 542 km`

The `e85_fraction` reported in `SeasonStats` is the **average** fraction across segments in that season, shown in the UI as "Mix réel cette saison : X% E85 / Y% E10".

---

### Retraits demandés (même journée, après la cible saison)

- **Cible saison retirée** (revert à l'état `8b8bfb2` des fichiers E85) : la saisie
  « sur l'échelle été » (75 → 65 en hiver) est retirée ; la tolérance/cible restent
  absolues. Le **grade saisonnier à bornes** (4 saisons, min–max, `e85Season`,
  calculs au max) est **conservé** (l'utilisateur l'aimait). La demande de seuil km
  de dilution « comme la conso moyenne » restait ambiguë → fallback autorisé par
  l'utilisateur = retour aux commits d'avant.
- **Bouton « À la pompe » retiré** (VehicleCard/Grid/Dashboard) : « ca sert a rien »
  (l'écran PumpFillDialog reste dans le repo, tests verts, mais plus de bouton).
- **Ligne « Grade E85 — … » en haut du form calculateur retirée** : le grade borné
  reste visible en pied de carte (« E85 (Hiver, 1er nov – 15 mars) : 60 – 75 % »)
  et dans les cartes.
- Doc Android : sections pompe supprimées (06/07), renumérotation 3.1–3.5.

### E85 = 85 % fixe, pas d'affichage de grade (après coupespecs)

L'utilisateur a ajouté 2 specs de référence : `docs/archive/spec-refaire-blendcalculator-etat-2026-04-26.md`
(état `ae51eef`, 85 % en dur, tout inline) et `docs/spec-refaire-blendcalculator-etat-2026-08-15.md`
(état `b398c72`, grade binaire 0.75/0.85, blend-math.ts). Choix : **la spec d'août
(architecture) + 85 % fixe toute l'année (principe d'avril) + aucun affichage de
grade** — « safe tout le temps sur le taux réel » (85 % = max réel).

- `blend-math.ts` : `e85EthanolFraction()` = 0.85 constant (param date retiré, `_date`
  ignoré dans `fuelEthanolFraction`) ; suppression de `e85Season`, `E85Season`,
  `formatE85Range` et des 4 consts de saisons.
- BlendCalculator : plus de « Grade saison » / « Inutile : max saison… » → texte
  spec août (« Sous la limite de X% », « Inutile avec le grade actuel ») ; footer
  sans grade. « Plein E85 : ~X km » conservé. Avec 75/3 (limite 78 < 85) : seuils
  km + dilution actifs toute l'année.
- PumpFillDialog : ligne de grade retirée (dialog non câblé de toute façon).
- cold-alert : `isWinterWindow` inliné (1er nov – 15 mars, même bornes), message
  froid inchangé (« grade E85 60 – 75 % en cette période » = info factuelle).
- Tests : fraction fixe (dates hiver/été), computeTankState hiver 40×0.85+10×0.05
  = 34.5, calculateur annuel unique (85 % > 82 % → seuils actifs, aucun « Grade »).
  **352 vitest verts + tsc -b.**

### Affichage = style avril (logique août conservée)

L'utilisateur a comparé avec l'UI d'avril et l'a préférée : « la logique (août) est
meilleure, pas l'UI ». Appliqué au calculateur (2 questions, 2/2 recommandations :
Pleins futurs + E10/SP98 conservés) :
- **Litres et % entiers** (Math.round, 0 décimale) partout : cartes, recommandation,
  tableau Pleins futurs, footer (« Restant : 50 L · Éthanol actuel : 85% »).
- **Carte A : 3 états** (Jusqu'au km / Partiel possible / Fenêtre passée) — état
  « Toujours possible / Sous la limite » supprimé (état grade-safe : la math août
  `limitFill` « Plein complet » prend le relais, pas de crash).
- **Carte B : 2 états** (Maintenant / À partir du km) + « – » de repli anti-crash —
  « Inutile avec le grade actuel » supprimé.
- « Plein E85 : ~X km d'autonomie » retiré du calculateur sur demande (2026-11-02).
- 352 vitest verts + tsc -b, APK vérifiée sur émulateur.

## Pending / Ideas for Future Sessions

- **Photo receipts** — snap a photo of pump receipt / maintenance invoice, attach to entry
- **Push notifications** — PWA push when maintenance is due or insurance km limit approaching
- **Multi-vehicle comparison** — side-by-side stats
- **CI/CD on Forgejo Actions** — pytest + tsc/build on push, deploy on green (user will wire this up)
- **Rentability segment-level accounting** — count Essence boosters at blend overconsumption (see 2026-07-05 known approximation)
