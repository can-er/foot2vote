# User Stories — Chef de Groupe

Le chef de groupe est l'administrateur d'un groupe Foot2Vote. Il a la main sur tout le cycle de vie des matchs, la gestion des membres et les parametres du groupe.

---

## Epic 1 — Creation et gestion du groupe

### US-CG-001 : Creer un groupe — **P0**

**En tant que** chef de groupe,
**Je veux** creer un nouveau groupe a mon inscription,
**Afin de** disposer d'un espace dedie pour mes sessions de foot.

**Criteres d'acceptation :**
- [ ] A l'inscription, un groupe par defaut est cree avec mon nom ("Groupe de X")
- [ ] Je suis automatiquement defini comme ADMIN de ce groupe
- [ ] Un code d'invitation unique est genere
- [ ] Je peux renommer le groupe depuis les parametres

---

### US-CG-002 : Renommer le groupe — **P0**

**En tant que** chef de groupe,
**Je veux** modifier le nom de mon groupe,
**Afin de** lui donner une identite claire ("Futsal du Jeudi", "Les Vieilles Gloires").

**Criteres d'acceptation :**
- [ ] Le nom est editable depuis la page Parametres
- [ ] Le changement est repercute partout (sidebar, header, dashboard)
- [ ] Seul un ADMIN peut renommer

---

### US-CG-003 : Partager le code d'invitation — **P0**

**En tant que** chef de groupe,
**Je veux** copier facilement le code d'invitation,
**Afin de** le partager en 2 clics sur WhatsApp avec mes potes.

**Criteres d'acceptation :**
- [ ] Bouton "Copier" dans Parametres > General
- [ ] Toast de confirmation apres copie
- [ ] Le code est affiche en monospace pour faciliter la lecture

---

### US-CG-004 : Regenerer le code d'invitation — **P1**

**En tant que** chef de groupe,
**Je veux** regenerer le code d'invitation en un clic,
**Afin de** bloquer l'acces a d'anciens joueurs sans inviter un a un les actuels.

**Criteres d'acceptation :**
- [ ] Bouton "Regenerer" visible uniquement pour l'ADMIN
- [ ] Confirmation avant regeneration (warning : l'ancien code ne marchera plus)
- [ ] Le nouveau code est immediatement actif
- [ ] Les membres deja dans le groupe ne sont pas affectes

---

### US-CG-005 : Supprimer le groupe — **P1**

**En tant que** chef de groupe,
**Je veux** supprimer definitivement mon groupe,
**Afin de** cleaner mes donnees quand le groupe n'existe plus.

**Criteres d'acceptation :**
- [ ] Action dans "Zone de danger" (Parametres)
- [ ] Double confirmation (texte a taper : nom du groupe)
- [ ] Cascade : tous les matchs, votes, membres sont supprimes
- [ ] Les joueurs sont rediriges vers la liste de leurs autres groupes

---

## Epic 2 — Gestion des membres

### US-CG-010 : Creer un compte pour un joueur — **P0**

**En tant que** chef de groupe,
**Je veux** creer un compte joueur et lui fournir des credentials temporaires,
**Afin de** inclure des potes qui n'ont pas envie de faire l'inscription eux-memes.

**Criteres d'acceptation :**
- [ ] Bouton "Ajouter un joueur" dans Parametres > Membres
- [ ] Saisie : nom, surnom, email (le mot de passe est auto-genere)
- [ ] Le mot de passe temporaire est affiche UNE SEULE FOIS a l'ecran avec un bouton "Copier"
- [ ] Le joueur est flagge `mustChangePassword: true` en base
- [ ] A la premiere connexion, le joueur est force de changer son mot de passe avant d'acceder au dashboard

**Notes / edge cases :**
- Si l'email est deja pris, proposer de rattacher le compte existant au groupe a la place
- Le mot de passe temporaire ne doit pas etre stocke en clair, meme temporairement
- Option : envoyer automatiquement le mot de passe par email (phase 2)

---

### US-CG-011 : Supprimer un membre — **P0**

**En tant que** chef de groupe,
**Je veux** retirer un joueur du groupe,
**Afin de** nettoyer les inactifs ou gerer les departs.

**Criteres d'acceptation :**
- [ ] Icone poubelle visible uniquement pour l'ADMIN sur chaque ligne membre
- [ ] Confirmation avant suppression
- [ ] Les stats historiques du joueur sont conservees (matchs passes intacts)
- [ ] Le joueur n'apparait plus dans la liste de selection des futurs matchs
- [ ] Je ne peux pas me supprimer moi-meme

---

### US-CG-012 : Promouvoir un co-admin — **P1**

**En tant que** chef de groupe,
**Je veux** nommer un co-administrateur,
**Afin de** deleguer la gestion quand je suis indispo (vacances, blessure).

**Criteres d'acceptation :**
- [ ] Menu contextuel sur un membre : "Promouvoir ADMIN"
- [ ] Le co-admin a les memes droits (creer match, saisir score, etc.)
- [ ] Seul l'ADMIN original peut retrograder un co-admin
- [ ] Un groupe peut avoir plusieurs admins

---

### US-CG-013 : Transferer la propriete du groupe — **P2**

**En tant que** chef de groupe,
**Je veux** ceder mes droits d'admin principal a un autre joueur,
**Afin de** quitter proprement le groupe sans le supprimer.

**Criteres d'acceptation :**
- [ ] Action dans Parametres > Zone de danger
- [ ] Selection du nouveau proprietaire parmi les membres existants
- [ ] Double confirmation
- [ ] Apres transfert, je deviens PLAYER simple

---

## Epic 3 — Sessions et matchs

### US-CG-020 : Creer un match — **P0**

**En tant que** chef de groupe,
**Je veux** creer une nouvelle session de match,
**Afin de** preparer la prochaine date dans l'app apres avoir collecte les dispos sur WhatsApp.

**Criteres d'acceptation :**
- [ ] Formulaire : date, heure, lieu
- [ ] Le match est cree en statut PLANNED
- [ ] Il apparait sur le dashboard de tous les membres comme "Prochain match"
- [ ] Je peux le creer meme sans avoir encore saisi les 10 retenus
- [ ] Enchainement naturel : apres creation, proposition directe de "Selectionner les 10 joueurs" (US-CG-023)

---

### US-CG-021 : Dupliquer un match recurrent — **P1**

**En tant que** chef de groupe,
**Je veux** dupliquer la derniere session en 1 clic pour la semaine prochaine,
**Afin de** gagner du temps quand on joue toujours au meme endroit, meme heure.

**Criteres d'acceptation :**
- [ ] Bouton "Dupliquer pour la semaine prochaine" sur un match existant
- [ ] La date est avancee de 7 jours, le lieu et l'heure sont conserves
- [ ] Les joueurs et equipes NE SONT PAS dupliques (la compo est recomposee chaque semaine)
- [ ] Le nouveau match est cree en PLANNED

---

### US-CG-022 : Creer un match recurrent — **P2**

**En tant que** chef de groupe,
**Je veux** definir une recurrence hebdomadaire ("tous les jeudis 20h, UrbanSoccer"),
**Afin de** ne pas avoir a creer manuellement chaque semaine.

**Criteres d'acceptation :**
- [ ] Option "Recurrence" au moment de creer un match
- [ ] Generation automatique des 4 prochaines occurrences en PLANNED
- [ ] Chaque occurrence est editable independamment
- [ ] Je peux rompre la serie a tout moment

---

### US-CG-023 : Saisir rapidement les 10 joueurs retenus — **P0**

**En tant que** chef de groupe,
**Je veux** selectionner en moins de 30 secondes les 10 joueurs qui ont confirme sur WhatsApp,
**Afin de** passer du vote WhatsApp a la compo d'equipes sans friction.

**Contexte :** Les dispos sont recueillies sur WhatsApp le vendredi. Le dimanche soir, le chef ouvre l'app et doit transformer cette liste en une selection dans Foot2Vote. Cette etape doit etre tres rapide.

**Criteres d'acceptation :**
- [ ] Page "Selection des joueurs" accessible depuis le detail du match ou directement au moment de la creation
- [ ] Liste de tous les membres du groupe avec checkbox, triee par frequence de participation (les reguliers en haut)
- [ ] Recherche par nom/surnom pour trouver vite un joueur dans un grand groupe
- [ ] Compteur bien visible "X / 10 selectionnes" (10 est la valeur par defaut, configurable par groupe)
- [ ] Validation bloquee si le compte n'est pas atteint
- [ ] Raccourci : bouton "Reprendre la compo du match precedent" (si la plupart sont les memes reguliers)
- [ ] Optionnel : zone "coller une liste" (parse des noms separes par virgule / retour a la ligne) pour import direct depuis un message WhatsApp copie

**Notes / edge cases :**
- Si un joueur confirme sur WhatsApp mais n'existe pas encore dans l'app, le chef doit pouvoir le creer a la volee (lien vers US-CG-010)
- Le parametre "nombre de joueurs par match" est configurable au niveau du groupe (10 par defaut, pour du 5v5)

---

### US-CG-024 : Designer une liste de remplacants — **P1**

**En tant que** chef de groupe,
**Je veux** indiquer 2-3 remplacants potentiels en plus des 10 titulaires,
**Afin de** avoir des plans B pretes en cas de forfait last-minute.

**Contexte :** Il arrive qu'un des 10 se blesse ou se desiste le jour J. Plutot que de rappeler tout le monde sur WhatsApp, le chef a deja identifie les prochains a appeler.

**Criteres d'acceptation :**
- [ ] Champ optionnel "Remplacants" sur le detail du match
- [ ] Liste ordonnee (le premier est appele en priorite)
- [ ] Si un titulaire se desiste, bouton "Promouvoir remplacant" qui swap automatiquement avec le premier de la liste
- [ ] Les remplacants non utilises n'apparaissent pas dans les stats du match

---

### US-CG-026 : Composer les equipes manuellement — **P0**

**En tant que** chef de groupe,
**Je veux** glisser-deposer les joueurs dans Equipe A ou Equipe B,
**Afin de** garder le controle total de la compo quand je connais la forme du moment.

**Criteres d'acceptation :**
- [ ] Interface drag & drop (mobile friendly : tap pour switch)
- [ ] Affichage en temps reel de la moyenne de note par equipe
- [ ] Ecart affiche en live
- [ ] Bouton "Reset"

---

### US-CG-027 : Generer des equipes equilibrees automatiquement — **P0**

**En tant que** chef de groupe,
**Je veux** generer des equipes equilibrees par l'algo,
**Afin d'** obtenir une compo equitable basee sur les notes historiques.

**Criteres d'acceptation :**
- [ ] Bouton "Equilibrage auto" depuis la page de composition
- [ ] L'algo utilise la moyenne glissante (5 derniers matchs) par defaut
- [ ] Option : basculer en "moyenne globale"
- [ ] Je peux regenerer plusieurs propositions et choisir celle qui me plait
- [ ] Je peux ajuster manuellement apres coup

---

### US-CG-028 : Remplacer un joueur a la derniere minute — **P1**

**En tant que** chef de groupe,
**Je veux** swap un joueur desiste par un remplacant,
**Afin de** gerer les forfaits du jour J sans devoir tout recomposer.

**Criteres d'acceptation :**
- [ ] Action "Remplacer" sur un joueur d'une equipe
- [ ] Liste des remplacants potentiels (soit ceux definis en US-CG-024, soit tous les autres membres du groupe)
- [ ] Le remplacant herite de la meme equipe et position
- [ ] Historique conserve (trace du desistement)
- [ ] L'ecart de moyenne entre les equipes est recalcule et affiche apres le swap

---

### US-CG-029 : Lancer le match — **P0**

**En tant que** chef de groupe,
**Je veux** passer le match en IN_PROGRESS,
**Afin de** signaler que le match a commence (utile pour le score en direct et le chat).

**Criteres d'acceptation :**
- [ ] Bouton "Lancer le match" sur le detail du match PLANNED
- [ ] Statut passe a IN_PROGRESS
- [ ] La compo est figee (plus de swap apres lancement)
- [ ] Les joueurs voient un badge "En cours" sur leur dashboard

---

### US-CG-030 : Saisir le score final — **P0**

**En tant que** chef de groupe,
**Je veux** entrer le score final Equipe A vs Equipe B,
**Afin de** cloturer le match et ouvrir la phase de vote.

**Criteres d'acceptation :**
- [ ] Inputs numeriques avec validation (>= 0)
- [ ] Bouton "Valider et ouvrir les votes" → statut FINISHED
- [ ] Une notification est envoyee a tous les joueurs du match ("C'est l'heure de voter !")
- [ ] Je peux corriger le score tant que les votes ne sont pas clotures

---

### US-CG-031 : Saisir le score en direct — **P2**

**En tant que** chef de groupe,
**Je veux** incrementer le score pendant que le match est IN_PROGRESS,
**Afin que** les absents puissent suivre en direct et ajouter un peu de fun.

**Criteres d'acceptation :**
- [ ] Boutons +1 / -1 sur chaque equipe pendant IN_PROGRESS
- [ ] Affichage live sur le dashboard des membres
- [ ] Optionnel : associer chaque but a un buteur (US-OR-010)

---

### US-CG-032 : Cloturer la phase de vote — **P0**

**En tant que** chef de groupe,
**Je veux** cloturer les votes manuellement ou automatiquement,
**Afin de** figer les notes et afficher les resultats.

**Criteres d'acceptation :**
- [ ] Bouton "Cloturer les votes" sur un match FINISHED
- [ ] Option parametrable : cloture auto apres 48h / 7j
- [ ] Statut passe a VOTING_CLOSED
- [ ] Les moyennes sont calculees et figees
- [ ] Les notes sont visibles a tous

---

### US-CG-033 : Annuler un match — **P1**

**En tant que** chef de groupe,
**Je veux** annuler un match prevu,
**Afin de** gerer une annulation (meteo, terrain indispo).

**Criteres d'acceptation :**
- [ ] Bouton "Annuler" sur un match PLANNED ou IN_PROGRESS
- [ ] Raison optionnelle (meteo, blesse, autre)
- [ ] Notification envoyee aux joueurs convoques
- [ ] Le match annule reste visible dans l'historique avec badge "Annule"
- [ ] Aucun impact sur les stats

---

### US-CG-034 : Corriger un match apres cloture — **P2**

**En tant que** chef de groupe,
**Je veux** corriger une erreur sur un match deja cloture (score errone, joueur oublie),
**Afin de** garantir l'integrite des stats.

**Criteres d'acceptation :**
- [ ] Action reservee a l'ADMIN
- [ ] Historique de modification conserve (qui, quand, quoi)
- [ ] Les stats sont recalculees apres correction
- [ ] Notification aux joueurs impactes

---

## Epic 4 — Parametres et configuration

### US-CG-040 : Configurer le systeme de vote — **P1**

**En tant que** chef de groupe,
**Je veux** regler les parametres de vote,
**Afin d'** adapter l'app a la culture de mon groupe.

**Criteres d'acceptation :**
- [ ] Toggle auto-evaluation (un joueur peut se noter lui-meme ?)
- [ ] Toggle anonymat des votes (les autres voient qui a note combien ?)
- [ ] Parametre "fenetre de vote" : 24h / 48h / 7j / illimite
- [ ] Parametre "echelle" : 1-5 / 1-10 / demi-points autorises

---

### US-CG-041 : Consulter les stats globales du groupe — **P1**

**En tant que** chef de groupe,
**Je veux** voir une vue synthetique des stats de mon groupe,
**Afin de** animer mon groupe ("150 matchs joues depuis le debut !").

**Criteres d'acceptation :**
- [ ] Tableau de bord admin : nb matchs, nb joueurs, note moyenne globale
- [ ] Top 3 / Flop 3 du mois
- [ ] Matchs joues par mois (graph)
- [ ] Taux de participation aux votes

---

### US-CG-042 : Exporter les donnees — **P2**

**En tant que** chef de groupe,
**Je veux** exporter les matchs et stats en CSV,
**Afin de** garder une trace hors-app et pouvoir analyser ailleurs.

**Criteres d'acceptation :**
- [ ] Bouton "Exporter" dans Parametres
- [ ] Formats : CSV (matchs), CSV (joueurs), JSON (complet)
- [ ] Periode selectionnable

---

### US-CG-043 : Configurer le nombre de joueurs par match — **P1**

**En tant que** chef de groupe,
**Je veux** definir le nombre de joueurs attendus par match au niveau du groupe,
**Afin que** la page de selection (US-CG-023) valide le bon compte (5v5 = 10, 6v6 = 12, 7v7 = 14).

**Criteres d'acceptation :**
- [ ] Parametre "Taille d'equipe" dans Parametres > General
- [ ] Valeurs possibles : 4v4 / 5v5 / 6v6 / 7v7 / 8v8 / 11v11 / libre
- [ ] Impact : compteur et validation sur la page US-CG-023
- [ ] Modifiable a tout moment (n'affecte pas les matchs passes)
