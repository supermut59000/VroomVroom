# Flux, affichages et états de l'app — référence de vérification

> 2026-11-16 · App Android Capacitor (React 19) + web. **But** : vérifier écran par écran
> que tout affiche le **bon thème**, la **bonne mise en forme** et le **bon état**
> (chargement / vide / erreur / succès / hors-ligne).
>
> Ce fichier est la **checklist d'acceptation visuelle**. Il ne remplace pas
> [docs/palette.md](palette.md) (couleurs) ni [docs/agent-playbook-mobile.md](agent-playbook-mobile.md)
> (pipeline de build, bugs déjà diagnostiqués).
>
> Ligne `Statut` : **V** = vérifié sur émulateur (Pixel-like Android 16, mode jour ET nuit),
> **C** = corrigé dans le code mais pas encore revu à l'œil, **—** = comportement attendu, rien à corriger.

---

## 1. La règle des cinq états

Tout écran qui lit des données doit distinguer ces cinq cas. **Un écran de chargement
ne doit jamais afficher un état « vide »** (c'est le défaut qui a produit les faux
« Aucun plein » / « Aucune conversion » observés).

| État | Ce qui doit s'afficher | Comment |
|---|---|---|
| **Chargement** | Squelette `Skeleton` de **hauteur constante** (pas de saut de mise en page au chargement des données) | `isLoading` → squelette, liste/pagination masquées |
| **Vide** | Message explicite en `text-muted-foreground` (« Aucun plein sur cette période », « Aucune maintenance enregistrée », « Aucun événement enregistré », « Aucune station trouvée… ») | seulement quand la requête a réussi et renvoie 0 |
| **Erreur** | Icône `AlertCircle` en `text-destructive` + phrase courte + bouton **Réessayer** (`variant="outline"`, icône `RefreshCw`) | `isError` ; jamais un état vide silencieux |
| **Succès** | Toast thémé (vert sauge en jour, `--success-*` en nuit) | `toast.success` |
| **Hors-ligne** | Bannière + toast d'info « mis en file d'attente, synchronisation automatique » | mode serveur seulement |

**Quirk Android à connaître** : la détection passe par `navigator.onLine` (+ événements
`online`/`offline`). Sur la WebView d'émulateur, **le mode avion ne déclenche pas**
`offline` : la bannière « Mode hors-ligne » ne s'affiche pas, et l'échec se voit par
l'**état d'erreur** de l'écran puis la mise en file. La bannière fiable est celle de la
**file** (« n élément(s) en attente de synchronisation », visible dès `queue.length > 0`).

Écriture = validation bloquante par message d'erreur sous le champ
(`text-xs text-destructive`) ou toast, jamais un bouton qui « ne fait rien ».

---

## 2. Cascade des calques (z-index) — à ne jamais casser

Le défaut visuel le plus vicieux de l'app : un calque peint **par-dessus** un dialogue
masque un bouton et **avale le tap** (c'est la « vague bizarre » de pagination).

| Calque | Valeur | Fichier |
|---|---|---|
| FAB « ajouter un plein » (page) | `z-50` | `pages/Dashboard.tsx:238` |
| Bandeau overlay du guide (Tutorial) | `z-[200]` | `components/tutorial/TourGuide.tsx` |
| Dialogue (Radix Dialog : overlay + contenu) | `z-[60]` | `components/ui/dialog.tsx` |
| Contenu d'un **Select** ouvert (portails vers `<body>`) | `z-[65]` | `components/ui/select.tsx` |
| Contenu d'une **Tooltip** | `z-[65]` | `components/ui/tooltip.tsx` |
| Confirmation « es-tu sûr ? » (AlertDialog) | `z-[70]` | `components/ui/alert-dialog.tsx` |
| Sheet (fond de page, ex. Historique) | `z-50` | `components/ui/sheet.tsx` |

**Règle à retenir :** tout ce qui est *porté dans `<body>`* (Select, Tooltip, Dialog,
AlertDialog, Sheet) est en concurrence directe avec le dialogue parent. Un calque porté
à `z-50` disparaît derrière un dialogue à `z-[60]` → **menu déroulant invisible dans un
formulaire**. C'est exactement la régression corrigée le 2026-11-16 (§6).

---

## 3. Thème : ce qui doit venir de la palette

Source de vérité : **[docs/palette.md](palette.md)** + bloc `:root` / `.dark` de
`frontend-react/src/index.css`. Les classes sémantiques autorisées dans les composants :
`bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`,
`bg-primary`/`text-primary-foreground`, `border`, `ring`, `bg-destructive`,
`text-destructive`, `bg-popover`. Couleurs métier uniquement en variable :
`var(--ethanol)`, `var(--partial)`, `var(--tag-ethanol-bg|-text)`,
`var(--tag-partial-bg|-text)`, `var(--tag-lilas-*)`, `var(--tag-rose-*)`,
`var(--tag-teal-*)`, `var(--color-chart-fuel|purchase|maintenance|fixed)`,
`var(--c-blue)`, `var(--c-lilas)`, `var(--c-teal)`, `var(--c-rose)`,
`var(--success-*)`, `var(--warning-*)`, `var(--error-*)`, `var(--info-*)`.

**Interdit** — le contrôle `python3 scripts/audit-palette-classes.py` (racine du repo) doit
remonter **`anomalies: 0`**, sinon il sort en code 1 : `bg-green-*`, `text-red-*`, `hsl(...)`,
hex hors palette, `text-white`, `bg-black`, token `var(--…)` non défini dans `index.css`,
et classe arbitraire cassée (`bg-[var(--x)]0`).

Exceptions **assumées et documentées** (seules dérogations en vigueur) :

| Où | Couleur | Pourquoi |
|---|---|---|
| Bouton « Google Play » du panneau Don (`SettingsDialog.tsx:276`) | dégradé `#003087 → #009cde` + texte blanc | marque Google, imposée |
| Attributions Google Maps (`ui/map.tsx`) | `#4285F4` | marque Google, imposée |
| Fond cartographique MapLibre | teintes de la tuile | ce n'est pas de l'UI |
| Anneau blanc des marqueurs de station (`StationsMapView.tsx`) | `border-white` | convention cartographique (lisibilité sur fond de carte) |

### 3.1 La couche NATIVE Android (autour de l'horloge) — ce que le CSS ne peut pas couvrir

Le CSS ne peint pas : la barre de statut elle-même, le fond de fenêtre natif
(visibles au lancement et à l'overscroll), l'écran de lancement (splash), l'icône de
l'appli, et les **fenêtres que la WebView délègue à Android** — dont le sélecteur de date des
16 champs `type="date"`, qui garde son contrôle d'origine et dont les limites sont mesurées en
§17.2 et au playbook §5.14.

Valeurs en vigueur (contrôlées par `scripts/audit-theme-coverage.py`, qui scanne aussi
`res/**/*.xml` et les PNG du splash) :

| Surface | Jour | Nuit | Fichier |
|---|---|---|---|
| `colorPrimary` / `colorPrimaryDark` / `colorAccent` natifs | `#18181b` | `#fbfbfb` | `res/values/colors.xml`, `res/values-night/colors.xml` |
| Fond de fenêtre (`windowBackground`) | `#f4f4f5` | `#09090b` | `res/values/styles.xml`, `res/values-night/styles.xml` |
| Splash de lancement (logo `#7baaf7` / `#90c5ff`) | `#f4f4f5` | `#09090b` | `res/drawable*/splash.png`, `res/drawable*/splash_night.png` |
| Icône de l'appli (fond) | `#81c784` (éthanol) | idem | `res/values/ic_launcher_background.xml`, `res/drawable/ic_launcher_background.xml`, `res/mipmap-*/ic_launcher*.png` |
| Barre de statut | transparente, horloge **foncée** | transparente, horloge **claire** | `windowLightStatusBar` + `StatusBarSync` |
| Mode nuit Android | aligné sur le thème **de l'app** | — | `AppThemePlugin.java` + `MainActivity` |

Mesures sur l'émulateur (Android 16, 1080×1920), pixel à y=20 dans la bande de statut :
nuit `rgb(9,9,11)` = `#09090b` exact ; jour `rgb(244,244,245)` = `#f4f4f5` exact ;
carte `rgb(24,24,27)` = `#18181b` / `rgb(251,251,251)` = `#fbfbfb` exact. Aucune bande
grise native n'apparaît, y compris en tirant la page (overscroll neutralisé par
`overscroll-behavior: none`).

---

## 4. Flux A — Lancement, modes, guide

| # | Déclencheur | Ce qui s'affiche | Erreurs / états | Thème attendu | Statut |
|---|---|---|---|---|---|
| A1 | 1ᵉʳ lancement | `ModeSetup` : bienvenue, section « Comment ça marche », 3 étapes, rappel « Les données sont stockées sur ce téléphone (IndexedDB) ». **Aucun choix de mode.** | — | carte `bg-card` sur `bg-background`, texte `text-foreground` | V |
| A2 | Bouton « Ajouter ma voiture » | formulaire véhicule (flux C1) | échec → toast `Impossible d'ajouter le véhicule.` ; succès → toast `Véhicule ajouté` | toast `--success-*` / `--error-*` | V |
| A3 | Après le 1ᵉʳ véhicule | `TourGuide` : overlay `z-[200]` + étapes pointées (compteur, prix, station, « Appuie : ta consommation est calculée automatiquement ») | se ferme proprement si l'élément ciblé manque | `bg-popover` + `text-popover-foreground` | V (v1.0.9) |
| A4 | Redémarrage de l'app | données IndexedDB restaurées, aucune perte | — | — | V |

---

## 5. Flux B — Tableau de bord

| # | Déclencheur | Ce qui s'affiche | Erreurs / états | Thème attendu | Statut |
|---|---|---|---|---|---|
| B1 | Ouverture | `Header` = **un seul élément de verre** : bande status-bar + barre d'app, `sticky top-0` + `backdrop-blur` (`bg-background/95`, `supports-[backdrop-filter]:bg-background/60`). Horloge/icônes Android restent nettes (dessinées au-dessus de la WebView). | — | — | V |
| B2 | Header, icônes | « Prix des stations proches », « Changer le thème », « Réglages » | — | icônes `text-muted-foreground`, survol `hover:bg-muted` | V |
| B3 | Titre « Mes véhicules (n) » + grille | 1 carte par véhicule (`VehicleCard`) | 0 véhicule → écran d'accueil du flux A | carte `bg-card`, bordure `border` | V |
| B4 | Carte véhicule | nom, année · plaque, badge carburant, Compteur / Pleins / Conso / Total, « Dernier plein il y a X jours », 2 cases « Ce mois » et « Moy./mois », 5 icônes de pied de carte | stats en attente → valeurs `–` (pas de `NaN`, pas de 0 trompeur) | badge `--tag-*` ; cases en `bg-muted` | V |
| B5 | Badge assurance (km) | pastille sur la carte quand le suivi d'assurance est actif | — | `--tag-*` | V |
| B6 | Icônes de pied de carte | Ajouter un plein · Graphiques · Historique carburant · Voir la maintenance · Supprimer (corbeille rouge) | — | corbeille `text-destructive` ; icône E85 `text-[var(--tag-ethanol-text)]` | V |
| B7 | Swipe de la carte vers la gauche | panneau **Modifier** | — | panneau Modifier `bg-[var(--c-blue)]` + texte `zinc-900` (pas de `bg-muted`, invisible) ; panneau Supprimer `--destructive` | V |
| B8 | FAB bas-droite | bouton rond « ajouter un plein » | masqué derrière un dialogue ouvert (corrigé par la cascade §2) | `bg-primary` `text-primary-foreground` | V |
| B9 | Perte de connexion (mode serveur) | **Bannière hors-ligne** : « Mode hors-ligne : les modifications seront synchronisées au retour de la connexion », puis « n élément(s) en attente de synchronisation » | — | 1ʳᵉ bannière `bg-[var(--tag-partial-bg)]` + texte `--tag-partial-text` ; 2ᵈᵉ `--tag-lilas-*` | C |
| B10 | Écran d'accueil en échec | 3 squelettes de carte (`h-72`) pendant le chargement ; en échec : « Erreur lors du chargement des véhicules » + **Réessayer** ; sans véhicule : écran d'accueil du flux A | requête véhicule en échec (mode serveur, API éteinte) | message en `text-muted-foreground`, bouton `variant="outline"` | V |

---

## 6. Flux C — Véhicules

| # | Déclencheur | Ce qui s'affiche | Erreurs possibles (texte exact) | Succès (texte exact) | Statut |
|---|---|---|---|---|---|
| C1 | FAB / « Ajouter un véhicule » | dialogue `Ajouter un véhicule` ; champs obligatoires marqués `*` | `Année invalide.` · `Un véhicule avec cette plaque d'immatriculation existe déjà` · plaque automatiquement en MAJUSCULES | `Véhicule ajouté avec succès` | V |
| C2 | Carte → stylo | dialogue `Modifier le véhicule`, pré-rempli | idem C1 + `Véhicule non trouvé` | `Véhicule mis à jour` | V |
| C3 | Suppression (corbeille ou swipe) | confirmation thémée, variante `danger` (rouge) | — | `Véhicule supprimé` (soft delete ; `?force=true` = physique) | V |
| C4 | Clic sur la carte | `VehicleDetailsDialog` : infos véhicule, stats, autonomie par saison (ville/route), projection « Si 100 % Essence / Si 100 % E85 », suivi assurance, conversion E85 | données en attente → sections absentes (choix assumé, pas de « 0 » mensonger) | — | V |
| C5 | Carte → « Voir la maintenance » | flux E2 | — | — | V |
| C6 | Détails → bloc **Coût de possession** (`CostOfOwnershipSection`) | coût total, répartition carburant / maintenance / achat / fixes, coût/mois, coût/km tous frais, projection annuelle. **Disparaît si le coût total est nul** (véhicule sans achat ni plein) | requête en échec → bloc absent silencieusement (→ §8 point 4) | — | V |
| C7 | Détails → **Bilan de période** (`PeriodStatsDialog`) | Distance, conso **pondérée par la distance**, Prix moyen, Coût/jour, Maintenance ; cases KPI | `Impossible de charger le bilan.` + **Réessayer** · `Aucun plein sur cette période.` · `La date de fin doit être postérieure à la date de début` | — | V |
| C8 | Carte → icône Historique | **Sheet** `Historique du véhicule` = timeline chronologique pleins + maintenance fusionnés | `Erreur lors du chargement de l'historique.` + **Réessayer** · `Aucun événement enregistré.` | — | V |

---

## 7. Flux D — Pleins (carburant)

| # | Déclencheur | Ce qui s'affiche | Erreurs possibles | Succès | Statut |
|---|---|---|---|---|---|
| D1 | Icône pompe de la carte | `Ajouter un plein` · sous-titre « Marque (année) · PLAQUE » · **dernier compteur rappelé entre parenthèses** | `Remplis les champs obligatoires (*)` · `Prix invalide` · `Année invalide.` · erreur GPS affichée en `text-xs text-destructive` | `Plein ajouté avec succès` | V |
| D2 | Compteur **identique** au dernier relevé | **Confirmation thémée** : « Le compteur est identique au dernier relevé. Continuer ? » → `Continuer` / `Annuler` | *Annuler* : rien n'est enregistré, **la saisie est conservée** | *Continuer* : plein créé, **conso inchangée** (pas de segment fantôme de 0 km ; les litres s'additionnent au plein suivant) | V (jour + nuit) |
| D3 | Compteur **inférieur** au dernier relevé | même confirmation thémée | idem | idem | V |
| D4 | Case « Plein complet » | définit la segmentation fill-to-fill (partiel → litres accumulés jusqu'au prochain plein complet) | — | — | V |
| D5 | Select « Type de carburant » | groupes « Essence » (SP95-E10, SP98-E5) / « Autres » (Diesel, GPL, Électrique, Hybride), coche sur l'option active | — | — | V |
| D6 | Station (optionnel) | auto-complétion des stations ; GPS via l'icône cible | `Aucune station connue à proximité` | — | V |
| D7 | Icône liste de la carte | `Historique carburant` (`FuelViewDialog`) : 4 KPI + liste + pagination **20 / 50 / 100 / Tout** | *chargement* : squelette 4 KPI + 3 lignes · `Erreur lors du chargement des pleins.` + **Réessayer** (liste et pagination masquées tant que chargé/en erreur) · `No fuel entries found for this vehicle` | `Plein supprimé` | V |
| D8 | Ligne d'un plein → stylo | `Modifier le plein` pré-rempli | compteur en baisse → **confirmation thémée** ; `Fuel entry not found` | `Plein mis à jour` | V |
| D9 | Dialogue historique → « Graphiques » | `FuelCharts` : consommation, prix, coût mensuel, distance, odomètre, historique éthanol, carte des stations + filtres de dates Début/Fin + Reset (« n entrées filtrées ») ; bloc **🌿 Rentabilité E85** (coût du kit, amortissement, moy./mois, badges) | *chargement* : 3 squelettes · `Impossible d'afficher les graphiques.` + **Réessayer** | — | C |
| D10 | Header → « Prix des stations proches » | `StationPricesDialog` : sélecteur de commune (code postal plus fiable que le nom), rayon 2–50 km, tri Prix/Distance, filtre « Avec E85 », temps de trajet routier (« · calcul des temps de trajet… »), « Ajouter aux favoris », bascule liste/carte | spinner pendant la recherche · texte d'erreur de la requête en `text-destructive` · `Aucune station trouvée dans un rayon de {n} km.` · erreur GPS + **Réessayer** | — | V |
| D11 | Bascule carte dans ce dialogue | `StationsMapView` : marqueurs (vert = station la moins chère, ambre = favorite, neutre = autre), prix en étiquette, popup (nom, adresse, prix, distance **routière** sinon vol d'oiseau, « Y aller ») | carte vide si aucune station | fond `--ethanol` / `--partial` + glyphe en `zinc-900` (contraste), anneau blanc conservé | C |
| D12 | Plein enregistré hors-ligne | toast d'info | `Plein enregistré hors-ligne, sera synchronisé au retour de la connexion` | — | V |

---

## 8. Flux E — Maintenance

| # | Déclencheur | Ce qui s'affiche | Erreurs possibles | Succès | Statut |
|---|---|---|---|---|---|
| E1 | Icône clé de la carte | `Ajouter une maintenance` : type (select), date, km, coût, notes | `Remplis les champs obligatoires (*)` | `Maintenance ajoutée` | V |
| E2 | Icône liste (vue maintenance) | `MaintenanceViewDialog` : KPI + liste + rappels date/km | *chargement* : squelette · `Erreur lors du chargement des maintenances.` + **Réessayer** · `Aucune maintenance enregistrée` | `Maintenance supprimée` | V |
| E3 | Ligne → stylo | `Modifier la maintenance` | `Maintenance entry not found` | `Maintenance mise à jour` | V |
| E4 | Suppression | confirmation thémée `danger` | — | `Maintenance supprimée` | V |
| E5 | Rappel actif | pastille sur la carte véhicule (km ou date approchés) | — | `--tag-*` | V |
| E6 | Hors-ligne | info | `Serveur injoignable : maintenance mise en file d'attente, synchronisation automatique` | — | V |

---

## 9. Flux F — FlexFuel E85

| # | Déclencheur | Ce qui s'affiche | Erreurs / états | Succès | Statut |
|---|---|---|---|---|---|
| F1 | Icône fiole (calculateur) | `BlendCalculator` : litres et pourcentages **entiers**, sélecteur de diluant E10/SP98, odomètre +50/+100/+200, simulation « Pleins futurs » par paliers, **E85 = 85 % fixe toute l'année** | *chargement* : spinner · `Erreur lors du chargement de la conversion.` + **Réessayer** · *vide* : message explicite (n'apparaît **jamais** pendant le chargement) · « Fenêtre passée » | — | V |
| F2 | Carte « E85 pur » | 3 états : **Jusqu'au km X** / **Partiel possible** / **Fenêtre passée** | — | — | V |
| F3 | Carte « Dilution » | 2 états : **Maintenant** / **À partir du km Y** (5 L de diluant → cible exacte) | — | — | V |
| F4 | **Bandeau de plein partiel** | la couleur vient de **la bande de gauche** (`--partial` / `--tag-partial-*`) ; **la pastille « Partiel » reste neutre** | — | — | V (brief utilisateur, ne pas « corriger ») |
| F5 | Bouton mélange à la pompe | `PumpFillDialog` : diluant + E85 créés comme **2 entrées** (diluant `is_full_tank=false`, E85 `is_full_tank=true`, même date/compteur, `client_request_id` distincts), liste des stations à proximité | `t.pump.pricesRequired` · `t.pump.error` | `t.pump.success` | V |
| F6 | Détails → conversion E85 | `Ajouter une conversion E85` / `Modifier la conversion E85` : cible éthanol, tolérance, coût du kit | `Ce véhicule a déjà une conversion FlexFuel enregistrée` · `Aucune conversion FlexFuel trouvée` · `Coût requis` | `Conversion FlexFuel enregistrée` · `Conversion mise à jour` | V |
| F7 | Suppression de conversion | **confirmation thémée** « Supprimer la conversion FlexFuel ? » | *Annuler* : rien ne change | `Conversion supprimée` | V |
| F8 | Prix E10 de référence | `E10ReferencePriceDialog` : liste des prix, seed automatique à la 1ʳᵉ ouverture (prix le plus bas d'une station officielle de Paris) | `Prix invalide` · `Un prix de référence existe déjà pour cette date` · `Prix E10 non trouvé` · `Aucun prix enregistré` | `Prix E10 enregistré` · `Prix supprimé` · `Prix E10 de référence enregistré : {x} €/L` | V |
| F9 | — | **Alerte froid supprimée le 2026-12-01** (feature jugée inutile) : dialog, hook, `lib/cold-alert.ts`, `lib/notify.ts`, bouton flocon du Header, bannière du Dashboard, clés `t.coldAlert.*`, dépendance `@capacitor/local-notifications` | plus aucune : l'app ne demande **jamais** l'autorisation d'envoyer des notifications | — | supprimé |

---

## 10. Flux G — Réglages

| # | Déclencheur | Ce qui s'affiche | Erreurs possibles | Succès | Statut |
|---|---|---|---|---|---|
| G1 | Header → engrenage | `Paramètres` : compteurs Véhicules / Pleins / Stations, Guide de l'app (pliable), Faire un don, À propos, « Version de l'application », reset | `Réglages enregistrés` est le seul toast d'erreur possible ici : non | `Réglages enregistrés` | V |
| G2 | Thème jour/nuit | bascule globale (`next-themes`), persistée ; **tous** les écrans suivent (dialogues, toasts, cartes, graphiques, menus déroulants) | — | — | V |
| G3 | **10 taps rapides sur « Version »** | déverrouille la section « Serveur (avancé) » : URL + clé API + test de connexion | `Renseignez l'URL de l'API` · `Serveur injoignable (réseau/VPN, certificat, ou CORS)` · `Clé API invalide ou manquante` | `Mode serveur déverrouillé` | V |
| G4 | Panneau Don | bouton Google Play 5 étoiles, partage, lien `paypal.me/wiwibaguette` | — | — | V |
| G5 | Réinitialisation | confirmation thémée `danger` avant effacement des données locales | — | — | V |

---

## 11. Flux H — Hors-ligne & synchronisation (mode serveur)

| Situation | Affichage | Texte exact | Statut |
|---|---|---|---|
| Connexion perdue | bannière ambre en haut de page | « Mode hors-ligne : les modifications seront synchronisées au retour de la connexion » | C |
| Écriture pendant la coupure | toast d'info + mise en file (`localStorage vv_offline_queue`) | « Serveur injoignable : plein / modification / maintenance mis en file d'attente, synchronisation automatique » · « Plein enregistré hors-ligne, sera synchronisé au retour de la connexion » | V |
| Éléments en attente | bannière lilas | « n élément(s) en attente de synchronisation » | V |
| Retour de connexion | toast de succès | « n élément(s) synchronisé(s) » | V |
| Échec définitif d'un élément (erreur 4xx, pas réseau) | toast rouge 10 s, l'élément est retiré de la file | « {élément} : {message} » | V |
| Échecs réseau répétés après le seuil de tentatives | toast d'avertissement, la synchro continue | « n élément(s) toujours en attente après {n} tentatives : vérifiez le serveur ou la clé API. La synchronisation continue automatiquement. » | V |

---

## 12. Inventaire complet des messages visibles (pour contrôle d'orthographe et de thème)

**Succès** : `Véhicule ajouté` · `Véhicule ajouté avec succès` · `Véhicule mis à jour` ·
`Véhicule supprimé` · `Plein ajouté avec succès` · `Plein mis à jour` · `Plein supprimé` ·
`Maintenance ajoutée` · `Maintenance mise à jour` · `Maintenance supprimée` ·
`Conversion FlexFuel enregistrée` · `Conversion mise à jour` · `Conversion supprimée` ·
`Prix E10 enregistré` · `Prix supprimé` · `Prix E10 de référence enregistré : {x} €/L` ·
`Réglages enregistrés` · `Mode serveur déverrouillé` · `{n} élément(s) synchronisé(s)`

**Erreurs** : `Année invalide.` · `Prix invalide` · `Remplis les champs obligatoires (*)` ·
`Renseignez l'URL de l'API` · `Erreur lors de la suppression` · `Erreur lors de la création` ·
`Erreur lors de la mise à jour` · `Impossible d'ajouter le véhicule.` ·
`Erreur lors du chargement des pleins.` · `Erreur lors du chargement des maintenances.` ·
`Erreur lors du chargement de la conversion.` · `Erreur lors du chargement de l'historique.` ·
`Impossible de charger le bilan.` · `Impossible d'afficher les graphiques.` ·
`Erreur lors du chargement des véhicules` ·
`Serveur injoignable (réseau/VPN, certificat, ou CORS)` ·
côté API : `Véhicule non trouvé` · `Fuel entry not found` · `Maintenance entry not found` ·
`Un véhicule avec cette plaque d'immatriculation existe déjà` ·
`Un autre véhicule possède déjà cette plaque d'immatriculation` ·
`Ce véhicule a déjà une conversion FlexFuel enregistrée` · `Aucune conversion FlexFuel trouvée` ·
`Un prix de référence existe déjà pour cette date` · `Prix E10 non trouvé` ·
`Aucune station connue à proximité` · `No fuel entries found for this vehicle` ·
`No maintenance entries found for this vehicle` ·
`La date de fin doit être postérieure à la date de début` · `Clé API invalide ou manquante` ·
`Erreur interne du serveur` · `Une erreur inattendue s'est produite` (ErrorBoundary)

**Infos / avertissements** : les six messages du §11.

---

## 13. Ce qui a été corrigé dans cette passe (2026-11-16)

| # | Défaut trouvé | Preuve | Correctif |
|---|---|---|---|
| 1 | **Menu déroulant invisible dans un dialogue** (Select et Tooltip portés à `z-50` sous le dialogue `z-[60]`) : le tap sur « Type de carburant » dans `Ajouter un plein` ne donnait **rien** à l'écran | capture avant = rien ; après = liste complète au-dessus du dialogue | `select.tsx` et `tooltip.tsx` → `z-[65]` (entre dialogue 60 et confirmation 70) |
| 2 | **Bannière hors-ligne sans fond** : classe `bg-[var(--tag-partial-bg)]0` (un `0` parasite rendu la classe invalide) + `text-white` → texte blanc sur fond clair, **illisibile** | lecture du code ; introduite par le commit palette `4ae05e42` | `bg-[var(--tag-partial-bg)]` + texte `var(--tag-partial-text)` |
| 3 | Glyphe des marqueurs de station en `text-white` sur fond ambre (`--partial`) → contraste insuffisant | audit automatisé des classes | texte `zinc-900` sur fond teinté, `text-primary-foreground` sur fond neutre |
| 4 | Aiguille de boussole de la carte en `fill-red-500` / `fill-red-300` (teintes hors palette) | audit automatisé | `fill-[var(--destructive)]` (même rouge de la palette) + `opacity="0.6"` |
| 5 | `FuelCharts` affichait des **graphiques vides pendant le chargement** et silence total en cas d'échec | audit des composants branchés sur des requêtes | squelette 3 blocs + `Impossible d'afficher les graphiques.` + **Réessayer** |
| 6 | 47 fichiers `__pycache__/*.pyc` suivis par git malgré `.gitignore` → bruit dans tous les diffs | `git ls-files backend \| grep -c pycache` = 47 | non suivis (`git rm --cached`), `*.pyc` ajouté au `.gitignore` |
| 7 | **Étoile des stations favorites en `fill-yellow-400`** (2 sites) : jaune Tailwind avec contour ambre | `scripts/audit-theme-coverage.py` | `fill-[var(--partial)]` (même ambre que le marqueur « favorite » sur la carte) |
| 8 | **Thème natif Android hors palette** : l'app héritait des couleurs par défaut Capacitor (`#3F51B5` indigo, `#303F9F`, accent rose) et `AppTheme` était `Light.DarkActionBar` | audit des ressources + captures | `values/colors.xml` + `values-night/colors.xml` (primaire neutre), `AppTheme` → `DayNight.NoActionBar` |
| 9 | **L'activité utilisait le thème de SPLASH** : les réglages `windowBackground` / barre de statut de `AppTheme.NoActionBar` ne s'appliquaient **jamais** autour de l'horloge | `AndroidManifest.xml` (`android:theme="@style/AppTheme.NoActionBarLaunch"`) | `postSplashScreenTheme` → `AppTheme.NoActionBar`, + `statusBarColor`/`windowLightStatusBar` sur le thème de lancement (jour et nuit) |
| 10 | **Fenêtres natives blanches dans une app sombre** : sélecteur de date `<input type="date">` = panneau gris clair, texte **blanc sur gris** illisible ; cadran d'heure `<input type="time">` idem (le « truc chelou sur la partie horloge ») | captures avant/après sur Android 16 | plugin Capacitor maison `AppThemePlugin` + `MainActivity` : le **mode nuit Android est aligné sur le thème de l'app** (persisté en SharedPreferences, appliqué avant le premier dessin) ; `uiMode` retiré de `configChanges` pour que l'alignement se propage aux dialogues natifs |
| 11 | Splash = logo Capacitor sur **blanc pur** ; icône de l'appli sur vert émeraude `#10B981` / `#26A69A` | histogramme des PNG + audit XML | splash jour `#f4f4f5` + logo `#7baaf7`, splash nuit `#09090b` + logo `#90c5ff` (`splash_night`, choisi par `values-night` : AAPT2 refuse `drawable-night-<orientation>-<densite>`) ; icône ramenée à `#81c784` (éthanol) |
| 12 | Pas de `color-scheme` en CSS (ascenseurs, contrôles de formulaire, indicateur de calendrier restaient clairs en mode nuit) et rebond de la WebView laissant voir le gris natif sous l'horloge | lecture `index.css` | `color-scheme: light` / `dark` sur `:root` / `.dark` + `overscroll-behavior: none` |

**Vérifications : 364 tests vitest verts, `tsc -b` + `vite build` verts, ESLint propre sur les
fichiers touchés, `audit-palette-classes.py` = 0 anomalie, `audit-theme-coverage.py` = 0 couleur
hors palette sur 99 fichiers de fonctionnalité + ressources Android + PNG du splash.**
(Survivant : un avertissement `react-refresh/only-export-components` **préexistant** sur
`ui/map.tsx`, désactivé par commentaire dans ce fichier shadcn ; sans effet au runtime.)

---

## 14. Reste à confirmer à l'œil (checklist d'acceptation)

À faire sur l'émulateur, **mode jour puis mode nuit** :

1. **§3.1** — mesurer la bande de statut à y=20 dans les deux modes : attendu `#09090b`
   (nuit) et `#f4f4f5` (jour). **Fait et vérifié le 2026-11-16 sur Android 16.**
2. **§3.1** — ouvrir un sélecteur de date (n'importe quel formulaire) avec l'app en **nuit**
   alors qu'Android est en **jour** : il doit être sombre. **Fait et vérifié le 2026-11-16**
   (avant : panneau gris clair avec texte blanc illisible).
3. **§17.2** — sélecteur de date : vérifier sur le **téléphone réel** si la grille de jours
   apparaît (elle ne se dessine pas sur l'AVD Android 16 / WebView 133) ; et vérifier qu'avec le
   thème de l'app calé sur « système » le panneau est sombre quand Android est sombre.
4. **D9** — ouvrir « Graphiques » sur un véhicule à 160 pleins : vérifier les 3 squelettes
   pendant le chargement, puis l'absence de saut de mise en page.
5. **B9 / §11** — couper le réseau (mode avion de l'AVD) en mode serveur : vérifier que la
   bannière ambre a bien un fond et un texte lisibles, puis la bannière lilas « en attente »,
   puis le toast de synchronisation au retour.
6. **D11** — carte des stations : vérifier les trois types de marqueurs (vert/ambre/neutre) et
   la lisibilité du glyphe sur l'ambre.
7. **C6** — un véhicule **sans** prix d'achat ni plein : vérifier que le bloc « Coût de
   possession » est bien absent (et non affiché à 0 €). Décision à prendre : squelette ou
   absence assumée.
8. **§3** — `python3 scripts/audit-palette-classes.py` doit afficher `anomalies: 0` ; il est
   à lancer après **chaque** changement de couleur (les exceptions de marque sont dans la liste
   `EXCEPTIONS` du script, pas dans le code).
9. **A3** — réinitialiser l'app et refaire le guide pas à pas (le calque `z-[200]` doit rester
   au-dessus de tout, y compris du FAB).
10. **G3** — 10 taps sur « Version » : vérifier le déverrouillage serveur + le message
    `Serveur injoignable (réseau/VPN, certificat, ou CORS)` avec l'API éteinte.
11. **B10** — mode avion API éteinte : vérifier les 3 squelettes de carte, puis l'état d'erreur
    « Erreur lors du chargement des véhicules » + Réessayer (vérifié le 2026-11-16 sur Android 16).

---

## 15. Tri de la documentation (état après le nettoyage du 2026-11-16)

L'index complet et la règle de tri sont dans **[docs/README.md](README.md)**. Structure :

| Emplacement | Contenu |
|---|---|
| `docs/` | **actif** : `README.md` (index), `flows-etats.md` (ce fichier), `palette.md`, `agent-playbook-mobile.md`, `architecture.md`, `spec-refaire-blendcalculator-etat-2026-08-15.md`, `app-android-utilisation.md`, `plan-seo-llm.md` (travail non fait), `TODO.md` |
| `docs/etudes/` | **contexte analytique, non exécutoire** : `market-study-android.md`, `e85-community-research.md`, `gap-analysis.md`, `strategie-partage.md` |
| `docs/archive/` | **remplacé, à ne plus appliquer** : `spec-refaire-blendcalculator-etat-2026-04-26.md` (remplacée par celle du 2026-08-15), `plan-grade-e85-saisonnier.md` (la décision **inverse** a été appliquée : E85 85 % fixe, pas de saisonnalité), `spec-alerte-froid-et-filtre-e85.md` (**feature supprimée le 2026-12-01** ; seule la partie « filtre E85 des stations » reste en vigueur) |
| racine | `CONTEXT.md` + `SUMMARY.md` (exigés par `CLAUDE.md`), `CLAUDE.md`, `LOCAL_SETUP.md`, `PRODUCTION_DEPLOYMENT.md` (déploiement serveur uniquement) |

**Copies hors repo** : `~/Work/guide-app-android/` (`README.md`, `guide-pipeline-et-erreurs.md`,
`palette-couleurs.md`, `fluxes-etats-app.md`, `modifications-v1.0.9.md`). Ce sont des **copies** ;
en cas de divergence, la version du repo fait foi.

---

## 16. Deux points de sécurité toujours ouverts (hors UI)

1. **Fuite de secrets dans l'historique public de la branche `gh-pages`** : `.env.docker`
   (identifiants MariaDB) et `frontend-react/android/key.properties` (mot de passe du keystore
   d'upload) y ont été commités accidentellement puis retirés des pointeurs de branche — mais
   **ils restent dans l'historique public**. À faire : changer le mot de passe MariaDB et
   régénérer `~/.keys/vroomvroom-upload.jks` avant tout envoi au Play Console.
2. Le contrôle `react-refresh` de `ui/map.tsx` est désactivé par un commentaire dans ce fichier
   shadcn (voir §13) — aucun effet au runtime.
3. ~~`backend/.venv` est un stub~~ — **réglé le 2026-11-16** : venv recréé en Python 3.12
   (`uv venv --python 3.12 backend/.venv` + `requirements.txt`) et `pyrightconfig.json` (racine)
   pointe `venvPath: "backend"` / `venv: ".venv"` / `extraPaths: ["backend"]` : plus aucune
   importation backend non résolue. **Ne pas** le recréer avec le Python 3.14 de la machine : il
   n'a pas de roues pour les versions épinglées.

---

## 17. Passe du 2026-12-01 — alerte froid supprimée, sélecteur de date natif

### 17.1 Alerte froid : feature supprimée

Suppressions : `components/flexfuel/ColdAlertDialog.tsx` (+ son test), `hooks/use-cold-alert.ts`,
`lib/cold-alert.ts` (+ test), `lib/notify.ts` (+ test), bouton flocon du `Header`, bannière du
`Dashboard`, bloc `t.coldAlert.*` de `lib/i18n.ts`, dépendance npm `@capacitor/local-notifications`.
Conséquences visibles : l'app **ne demande plus l'autorisation d'envoyer des notifications**
(`POST_NOTIFICATIONS` disparaît de l'APK, il venait du plugin) ; le header n'a plus que 3 icônes.
`has_flexfuel` reste en place (il ouvre « À la pompe » et le suivi de rentabilité).
La spec est archivée : `docs/archive/spec-alerte-froid-et-filtre-e85.md` (seule la partie
« filtre E85 des stations » reste en vigueur).

### 17.2 Le champ « Date » reste un `<input type="date">` : ce qui est réparable et ce qui ne l'est pas

**État livré : le sélecteur d'origine, remis en place sur les 16 champs** (décision utilisateur du
2026-12-01, v1.1.5). Une version « trois Select dans l'app » (`DateSelect`) a été codée, testée
(348 tests) et vérifiée à l'écran dans les deux modes, puis **révoquée** : l'app garde le contrôle
natif. Le code est conservé dans l'historique (`30a1a1b3`) s'il faut le ressortir.

**Ce qui est réglé** (partie thème, mesurée) : la fenêtre de date suit désormais le thème de l'app.
Avant : panneau gris clair avec **texte blanc sur gris**, illisible dans une app sombre. Après :
fond sombre, texte lisible (alignement du mode nuit Android, §5.13 du playbook + `colors.xml`),
barre de statut transparente, pas de rebond natif.

**Ce qui n'est pas réglable depuis l'app** (partie contenu) : le corps du sélecteur — la grille des
jours — n'est **pas dessiné** dans l'émulateur (Android 16, AVD `vroomvroom36`) :

1. `<input type="date">` n'est pas rendu par la page : Chromium **délègue** le pickeur à une fenêtre
   séparée (visible dans `dumpsys window` comme seconde fenêtre `MainActivity`). Aucun CSS, aucune
   variable de thème de l'app ne peut atteindre son contenu.
2. La délégation aboutit au **widget de date de la plateforme** (android.widget.DatePicker /
   CalendarView). Sur cette image système, l'en-tête (« 2026 / Tue, Dec 1 ») et les boutons sont
   dessinés, **la grille reste vide**.
3. Preuve que ce n'est ni notre pont ni notre thème : en ouvrant nous-mêmes le `DatePickerDialog`
   depuis un plugin Capacitor (Toast émis par la méthode = code bien exécuté), on obtient le même
   résultat : fenêtre thémée, boutons « OK / Annuler » (chaînes de la plateforme), **grille vide** —
   avec les deux parents de thème essayés (`Theme.AppCompat.DayNight.Dialog.MinWidth`, AppCompat ne
   fournit pas `android:datePickerStyle`, puis `Theme.DeviceDefault[.Light].Dialog.MinWidth`).
4. Les leviers restants seraient une dépendance de plus (Material Components + `MaterialDatePicker`
   + thème Material3 pour l'activité) ou un composant maison : ce sont des **changements d'interface**,
   pas la correction du contrôle existant. La dépendance est écartée (règle du projet : pas de
   librairie lourde pour un besoin ponctuel) et le composant maison révoqué par toi.
5. Non vérifiable ici : sur un téléphone avec un WebView à jour, ce même input ouvre en général un
   calendrier fonctionnel (le WebView fournit son propre pickeur). À confirmer sur l'appareil réel.

Ce que l'application garde donc : `min` / `max` déclarés sur les champs (PeriodStatsDialog :
Début ≤ Fin), `color-scheme: light|dark` (champs, ascenseurs, indicateurs de calendrier) et le mode
nuit Android aligné. Rien de plus n'est atteignable sans changer le contrôle lui-même.

Tests : **343 vitest verts** (21 tests d'alerte froid supprimés, test du header remplacé par un
contrôle d'absence), `tsc -b` + `vite build` verts, `audit-palette-classes.py` = 0 anomalie,
`audit-theme-coverage.py` = 0 couleur hors palette. **Release v1.1.5 / versionCode 18**
(v1.1.4 / vc17 avait livré `DateSelect` ; la ligne 1 de « Ajouter un plein » est revenue à
`grid-cols-[1fr_1fr_auto]` date + compteur + GPS).
