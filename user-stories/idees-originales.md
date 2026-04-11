# User Stories — Idees originales

Ce fichier contient des stories bonus, creatives, qui sortent du scope MVP mais qui peuvent vraiment differencier Foot2Vote. Certaines sont fun, d'autres repondent a des problemes reels non evidents (fair-play, biais de vote, logistique, cohesion de groupe).

Toutes sont classees P2 ou P3 sauf mention contraire.

---

## Fair-play et integrite des votes

### US-OR-001 : Vote anonyme — **P1**

**En tant que** joueur,
**Je veux** que personne ne puisse savoir combien j'ai mis a un tel,
**Afin de** voter honnetement sans peur des represailles ou de l'ambiance plombee.

**Criteres d'acceptation :**
- [ ] Parametre groupe : votes anonymes ON/OFF (decide par l'admin)
- [ ] Si ON : seule la moyenne est affichee, pas le detail des votants
- [ ] Si OFF (transparence totale) : on peut cliquer pour voir qui a mis quoi
- [ ] Le backend garde tracabilite (anti-abus) meme en mode anonyme

**Pourquoi c'est important :** Le vote entre potes introduit un biais social enorme. Certains n'osent pas mettre 3/10 meme quand c'est merite, ou se vengent entre adversaires. L'anonymat desamorce ces biais.

---

### US-OR-002 : Detection des votes extremes / de vengeance — **P2**

**En tant que** chef de groupe,
**Je veux** etre alerte quand un joueur met systematiquement des notes extremes (toujours 1 ou toujours 10) a un autre joueur,
**Afin de** detecter les beefs et moderer.

**Criteres d'acceptation :**
- [ ] Algorithme qui compare le vote d'un joueur X sur Y avec la moyenne des autres votes sur Y
- [ ] Si ecart persistent sur 3+ matchs, badge "vote atypique" visible a l'admin uniquement
- [ ] L'admin peut neutraliser un vote specifique (en supprimant ou attenuant son poids)

---

### US-OR-003 : Poids de vote degressif en cas d'abstention — **P3**

**En tant que** joueur,
**Je veux** que les voteurs serieux aient plus de poids que les fantomes,
**Afin que** mes notes viennent de gens engages dans le groupe.

**Criteres d'acceptation :**
- [ ] Chaque joueur a un "coefficient de participation" calcule sur les 5 derniers matchs joues
- [ ] Si 5/5 votes effectues : coef 1.0
- [ ] Si 4/5 : coef 0.9... jusqu'a 0.2 si 1/5
- [ ] La moyenne affichee est ponderee par ce coef
- [ ] Toggle dans les parametres du groupe (active ou pas)

**Pourquoi c'est original :** Ca responsabilise et recompense les joueurs qui jouent le jeu a fond.

---

### US-OR-004 : Mode "cooldown" apres defaite — **P3**

**En tant que** chef de groupe,
**Je veux** retarder automatiquement l'ouverture des votes de 2h apres le match,
**Afin que** les frustrations a chaud redescendent et que les notes soient plus justes.

**Criteres d'acceptation :**
- [ ] Parametre groupe : "Delai post-match avant ouverture des votes" (0 / 1h / 2h / 24h)
- [ ] Pendant ce delai, le match est en FINISHED mais les votes sont bloques
- [ ] Notification envoyee a l'ouverture

---

## Gamification et engagement

### US-OR-010 : Elire l'homme du match — **P1**

**En tant que** joueur,
**Je veux** designer un MVP en plus des notes classiques,
**Afin de** mettre en lumiere une perf exceptionnelle qui depasse la moyenne arithmetique.

**Criteres d'acceptation :**
- [ ] En plus du vote 1-10, choix d'1 seul joueur "MVP du match"
- [ ] Le MVP est celui qui recoit le plus de voix
- [ ] En cas d'egalite : celui avec la meilleure moyenne sur le match
- [ ] Badge "MVP" sur la fiche joueur + compteur historique "X fois MVP"

---

### US-OR-011 : Badges et succes — **P2**

**En tant que** joueur,
**Je veux** debloquer des badges pour mes accomplissements,
**Afin de** avoir un systeme de fun long-terme.

**Idees de badges :**
- [ ] **Nouveau venu** : 1er match joue
- [ ] **Regulier** : 10 / 25 / 50 / 100 matchs
- [ ] **Note parfaite** : premiere fois > 9.0
- [ ] **Perfectionniste** : 3 matchs consecutifs > 8.0
- [ ] **Ironman** : 5 matchs sans desistement de suite
- [ ] **Citoyen** : voter pour 10 matchs de suite sans rater
- [ ] **L'indispensable** : convoque 10 matchs de suite
- [ ] **Le 12e homme** : souvent remplacant, rarement titulaire, toujours la
- [ ] **Le regisseur** : meilleure note du groupe sur un mois
- [ ] **Le phoenix** : remonter de > 2 points sur 5 matchs
- [ ] **Iceberg** : note > 7 dans 10 matchs ou ton equipe perd

**Criteres d'acceptation :**
- [ ] Page "Mes badges" sur le profil
- [ ] Notification au deblocage
- [ ] Les badges deja obtenus sont visibles publiquement

---

### US-OR-012 : Joueur du mois / de la saison — **P1**

**En tant que** chef de groupe,
**Je veux** que l'app designe automatiquement un joueur du mois,
**Afin de** animer le groupe et creer une competition saine.

**Criteres d'acceptation :**
- [ ] Calcul auto en fin de mois (meilleure moyenne sur > 3 matchs joues)
- [ ] Banniere sur le dashboard au debut du mois suivant
- [ ] Historique des joueurs du mois sur la fiche groupe
- [ ] Trophee virtuel sur le profil joueur

---

### US-OR-013 : Streaks — **P2**

**En tant que** joueur,
**Je veux** voir mes series de matchs consecutifs avec note > X,
**Afin de** avoir un objectif de continuite.

**Criteres d'acceptation :**
- [ ] Compteur "Series en cours" sur le profil : "4 matchs consecutifs > 7.0"
- [ ] Compteur "Meilleure serie all-time"
- [ ] Brise si une note est sous le seuil

---

## Stats avancees (originales)

### US-OR-020 : Duo stats — **P2**

**En tant que** joueur,
**Je veux** savoir avec quel(s) coequipier(s) je sur-performe,
**Afin de** decouvrir mon "binome" ideal.

**Criteres d'acceptation :**
- [ ] Sur mon profil : section "Mes binomes"
- [ ] Top 3 joueurs avec qui ma note moyenne (dans la meme equipe) est la plus haute
- [ ] Min 5 matchs joues ensemble pour etre eligible
- [ ] Affichage inverse aussi : "mauvais binomes"

**Pourquoi c'est original :** Ca reveille les chimies d'equipe. "Ah bah evidemment quand t'es avec Karim tu brilles, tout seul tu galeres."

---

### US-OR-021 : Rival tracker — **P2**

**En tant que** joueur,
**Je veux** voir mes stats face a un joueur specifique (quand on est dans des equipes adverses),
**Afin d'** avoir un rival personnel et du storytelling.

**Criteres d'acceptation :**
- [ ] Selection d'un "rival" sur mon profil
- [ ] Affichage : "X victoires / Y defaites / Z nuls face a lui"
- [ ] Note moyenne dans les matchs ou on est opposes
- [ ] Graph comparatif

---

### US-OR-022 : Poste prefere et equilibrage intelligent — **P2**

**En tant que** joueur,
**Je veux** indiquer mon poste prefere (GK / DEF / MIL / ATT),
**Afin que** l'algo d'equilibrage ne mette pas deux gardiens dans la meme equipe.

**Criteres d'acceptation :**
- [ ] Champ "Poste prefere" sur le profil
- [ ] L'algorithme d'equilibrage assure au moins 1 gardien par equipe si possible
- [ ] Si deux joueurs veulent etre GK : alternance des matchs
- [ ] Prise en compte pondere : GK compte plus dans le calcul si absent

---

### US-OR-023 : Matrice cohesion — **P3**

**En tant que** chef de groupe,
**Je veux** voir une heatmap de cohesion entre tous les joueurs,
**Afin de** comprendre qui joue bien avec qui et composer des equipes plus finement.

**Criteres d'acceptation :**
- [ ] Matrice N x N des joueurs
- [ ] Case (A, B) = note moyenne de A quand il est dans la meme equipe que B
- [ ] Couleurs de vert a rouge
- [ ] Utilisable pour override manuel des equipes

---

## Logistique

### US-OR-030 : Partage de frais — **P1**

**En tant que** chef de groupe,
**Je veux** indiquer le cout de la location du terrain et qui a paye,
**Afin de** gerer qui doit combien a qui.

**Criteres d'acceptation :**
- [ ] Champ "Cout total" sur le detail d'un match
- [ ] Auto-calcul : cout / nombre de joueurs presents
- [ ] Toggle "J'ai paye" par joueur
- [ ] Vue synthetique : "X doit Y a Z"
- [ ] Historique des dettes par joueur sur le mois

**Pourquoi c'est important :** C'est souvent la galere des groupes de foot amateur. Un gars avance, oublie qui a paye, les autres trainent... L'app peut resoudre ca.

---

### US-OR-031 : Meteo auto — **P2**

**En tant que** chef de groupe,
**Je veux** voir la meteo prevue a l'heure du match,
**Afin de** anticiper une annulation (pluie, orage).

**Criteres d'acceptation :**
- [ ] Fetch auto via API meteo en fonction du lieu + horaire
- [ ] Affichage sur le detail du match
- [ ] Alerte si pluie / orage prevus
- [ ] Pertinent surtout pour les terrains exterieurs

---

### US-OR-032 : Maillot / couleur d'equipe — **P3**

**En tant que** joueur,
**Je veux** savoir de quelle couleur m'habiller,
**Afin de** ne pas me retrouver en noir contre des mecs en noir.

**Criteres d'acceptation :**
- [ ] Champ "Couleur Equipe A" / "Couleur Equipe B" sur le match
- [ ] Pastille colore dans la notif de convocation
- [ ] Le chef peut definir des couleurs par defaut pour le groupe (toujours bleu vs blanc)

---

### US-OR-033 : Itineraire / GPS — **P2**

**En tant que** joueur,
**Je veux** cliquer sur le lieu du match et ouvrir directement Google Maps,
**Afin de** y aller sans me prendre la tete.

**Criteres d'acceptation :**
- [ ] Adresse structuree (autocomplete au moment de la creation)
- [ ] Bouton "Itineraire" sur le detail du match
- [ ] Ouverture dans Maps natif (Android / iOS / web)

---

## Social / communaute

### US-OR-040 : Chat par match — **P2**

**En tant que** joueur,
**Je veux** discuter avec les participants d'un match specifique,
**Afin de** gerer la logistique du jour J ("qui a les chasubles ?", "je serai en retard").

**Criteres d'acceptation :**
- [ ] Onglet "Chat" sur le detail du match
- [ ] Accessible uniquement aux joueurs convoques
- [ ] Messages textes simples, pas d'images (phase 1)
- [ ] Notifs des nouveaux messages

---

### US-OR-041 : Photo du match — **P2**

**En tant que** joueur,
**Je veux** uploader une photo de groupe apres le match,
**Afin de** avoir un petit feed souvenir.

**Criteres d'acceptation :**
- [ ] Upload de 1 a 3 photos par match (apres le coup de sifflet)
- [ ] Galerie accessible depuis le detail du match
- [ ] Vue "Feed" globale du groupe avec les dernieres photos
- [ ] Moderation : l'admin peut supprimer

---

### US-OR-042 : Anniversaires — **P3**

**En tant que** joueur,
**Je veux** que l'app souhaite les anniversaires des membres,
**Afin de** entretenir la cohesion de groupe meme hors terrain.

**Criteres d'acceptation :**
- [ ] Date de naissance optionnelle au profil
- [ ] Notif au groupe le jour J : "Aujourd'hui c'est l'annif de X !"
- [ ] Emoji gateau sur l'avatar pendant 24h

---

## Experience de jeu

### US-OR-050 : Mode "draft" / selection par capitaines — **P2**

**En tant que** chef de groupe,
**Je veux** organiser un draft en direct ou 2 capitaines choisissent leurs joueurs un par un,
**Afin de** revivre l'ambiance cour de recre.

**Criteres d'acceptation :**
- [ ] Mode alternatif a l'equilibrage auto
- [ ] Designation de 2 capitaines (manuellement ou les 2 plus hauts notes)
- [ ] Les capitaines choisissent a tour de role depuis leurs tels
- [ ] UI temps reel synchronisee
- [ ] Fun garanti

---

### US-OR-051 : Contraintes personnalisees d'equilibrage — **P3**

**En tant que** chef de groupe,
**Je veux** imposer des contraintes a l'algorithme d'equilibrage ("Lucas et Sam jamais ensemble", "Kevin et Ju toujours ensemble"),
**Afin de** gerer les affinites et les rivalites du groupe.

**Criteres d'acceptation :**
- [ ] Page "Regles d'equilibrage" dans parametres
- [ ] Type de contrainte : NEVER_TOGETHER / ALWAYS_TOGETHER
- [ ] L'algo les respecte si possible (warning si infaisable)

---

### US-OR-052 : Mode "match amical" inter-groupes — **P3**

**En tant que** chef de groupe,
**Je veux** organiser un match amical contre un autre groupe Foot2Vote,
**Afin de** creer des rencontres entre groupes et du storytelling.

**Criteres d'acceptation :**
- [ ] Invitation entre groupes via code
- [ ] Match cree sur les deux groupes simultanement
- [ ] Les deux groupes votent independamment
- [ ] Stats consolidees visibles pour les deux cotes

---

### US-OR-053 : Mode "captain's pick" post-match — **P3**

**En tant que** joueur,
**Je veux** que les capitaines puissent designer l'homme du match de leur equipe,
**Afin d'** ajouter une reconnaissance peer-to-peer au classique vote.

**Criteres d'acceptation :**
- [ ] Les 2 joueurs les mieux notes sur les 5 derniers matchs deviennent capitaines
- [ ] Ils doivent designer leur MVP d'equipe apres le match
- [ ] Un badge "Capitaine l'a choisi" apparait sur le profil

---

## Moderation et resolution de conflits

### US-OR-060 : Signalement d'un comportement — **P2**

**En tant que** joueur,
**Je veux** signaler un comportement problematique (violence, insulte, antijeu),
**Afin que** l'admin puisse intervenir.

**Criteres d'acceptation :**
- [ ] Bouton discret "Signaler" sur un joueur apres un match
- [ ] Motif + description
- [ ] Signalement vu uniquement par l'admin
- [ ] Si 3+ signalements : alerte prioritaire a l'admin

---

### US-OR-061 : Bloquer un joueur — **P3**

**En tant que** joueur,
**Je veux** indiquer que je prefere ne pas etre dans la meme equipe que telle personne,
**Afin de** gerer un mauvais feeling sans devoir quitter le groupe.

**Criteres d'acceptation :**
- [ ] Action privee "Je prefere ne pas jouer contre/avec X" (max 2 personnes)
- [ ] Uniquement visible par l'admin
- [ ] L'algo d'equilibrage essaie de respecter si possible
- [ ] Raison optionnelle (soft skills)

---

### US-OR-062 : Periode de blackout post-conflit — **P3**

**En tant que** chef de groupe,
**Je veux** ne plus convoquer temporairement un joueur qui a pose probleme,
**Afin de** l'ecarter sans le virer definitivement.

**Criteres d'acceptation :**
- [ ] Action "Mettre en pause" sur un membre
- [ ] Le joueur reste dans le groupe mais n'est plus convocable pendant X semaines
- [ ] Il voit un message "Tu es en pause jusqu'au..."
- [ ] Levee automatique ou manuelle

---

## IA et suggestions

### US-OR-070 : Suggestions d'equilibrage intelligent — **P3**

**En tant que** chef de groupe,
**Je veux** que l'app me suggere la meilleure compo parmi 3 algorithmes differents,
**Afin de** choisir celle qui colle le mieux a la realite.

**Criteres d'acceptation :**
- [ ] Algo 1 : moyenne all-time
- [ ] Algo 2 : forme glissante (5 derniers matchs)
- [ ] Algo 3 : basee sur les duos cohesifs (US-OR-020)
- [ ] Affichage des 3 propositions, l'admin choisit

---

### US-OR-071 : Commentaire IA post-match — **P3**

**En tant que** joueur,
**Je veux** lire un petit resume auto-genere apres chaque match,
**Afin de** avoir une narration fun ("Yassine porte encore son equipe avec une note de 8.5 face a un Diogo en dedans").

**Criteres d'acceptation :**
- [ ] Generation via LLM des que le vote est cloture
- [ ] 3-4 phrases, ton humoristique
- [ ] Visible sur le detail du match
- [ ] Parametrable : ton serieux / humoristique / chambreur

---

### US-OR-072 : Prediction de score avant le match — **P3**

**En tant que** joueur,
**Je veux** voir une prediction du score par l'app basee sur la compo,
**Afin de** avoir un teaser avant le match (et pouvoir chambrer apres).

**Criteres d'acceptation :**
- [ ] Calcul base sur la somme des notes moyennes par equipe
- [ ] Affichage "Probabilite de victoire : A 62% / B 38%"
- [ ] Visible des que la compo est validee
- [ ] Comparaison prediction vs reel apres le match

---

## Administration avancee

### US-OR-080 : Saisons avec reset automatique — **P2**

**En tant que** chef de groupe,
**Je veux** decouper l'activite du groupe en saisons,
**Afin de** avoir des classements sur des periodes delimitees et eviter que les anciens dominent pour toujours.

**Criteres d'acceptation :**
- [ ] Creation d'une "saison" (nom, date debut, date fin)
- [ ] Les stats sont cumulees par saison ET en all-time
- [ ] A la fin d'une saison : champion designe, podium affiche
- [ ] Hall of fame visible par annee

---

### US-OR-081 : Role "arbitre" (saisit le score sans jouer) — **P2**

**En tant que** chef de groupe,
**Je veux** designer un arbitre pour un match (joueur present qui ne joue pas),
**Afin de** gerer les blesses ou le mec qui vient juste regarder.

**Criteres d'acceptation :**
- [ ] Nouveau role match : REFEREE
- [ ] Il peut saisir le score, valider les fautes, cloturer
- [ ] Pas concerne par les votes (ne vote pas, n'est pas note)
- [ ] Stats "matchs arbitres" sur son profil

---

### US-OR-082 : Sondage libre — **P3**

**En tant que** chef de groupe,
**Je veux** lancer un sondage libre au groupe ("prochain maillot ?", "on change de terrain ?"),
**Afin de** prendre des decisions collectives sans WhatsApp.

**Criteres d'acceptation :**
- [ ] Creation de sondages avec options
- [ ] Deadline
- [ ] Resultats en temps reel
- [ ] Historique des sondages passes

---

### US-OR-083 : Joueur "mystere" / mode random — **P3**

**En tant que** chef de groupe,
**Je veux** cacher les notes et la compo jusqu'au debut du match,
**Afin de** creer de la surprise et supprimer le "je veux etre avec X".

**Criteres d'acceptation :**
- [ ] Parametre "Compo secrete" ON/OFF par match
- [ ] Si ON : les joueurs voient leur equipe UNIQUEMENT au moment du lancement
- [ ] Les notes individuelles restent masquees jusqu'a apres le match
- [ ] Mode fun pour casser la routine
