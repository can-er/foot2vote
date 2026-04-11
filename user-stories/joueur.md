# User Stories — Joueur

Le joueur est un membre regulier d'un groupe Foot2Vote. Il consulte les matchs auxquels il est convoque, joue, puis vote pour ses coequipiers / adversaires.

> **Note importante :** Les disponibilites ne sont PAS gerees dans l'app. Chaque vendredi, un sondage "je participe / je participe pas" est lance sur WhatsApp pour le match du lundi suivant, les 10 premiers "oui" sont retenus. Le joueur n'a donc rien a declarer dans Foot2Vote cote dispo : il constate qu'il est convoque (ou pas) quand le chef saisit la liste des 10.

---

## Epic 1 — Onboarding et authentification

### US-JR-001 : Rejoindre un groupe avec un code — **P0**

**En tant que** joueur,
**Je veux** rejoindre un groupe en saisissant un code d'invitation,
**Afin de** commencer a participer aux sessions sans attendre qu'un admin me cree un compte.

**Criteres d'acceptation :**
- [ ] Champ "Code d'invitation" optionnel a l'inscription
- [ ] Si le code est valide : rattachement direct au groupe en role PLAYER
- [ ] Si le code est invalide : message d'erreur clair + possibilite de creer un nouveau groupe
- [ ] Apres inscription, redirection directe vers le dashboard du groupe rejoint

---

### US-JR-002 : Rejoindre un groupe supplementaire — **P1**

**En tant que** joueur deja inscrit,
**Je veux** rejoindre un 2e (ou Nieme) groupe via un code,
**Afin de** gerer toutes mes equipes au meme endroit (ex: foot du jeudi + futsal du dimanche).

**Criteres d'acceptation :**
- [ ] Action "Rejoindre un groupe" dans le selecteur de groupe (sidebar)
- [ ] Saisie du code
- [ ] Bascule automatique vers le nouveau groupe
- [ ] Toutes les stats restent cloisonnees par groupe

---

### US-JR-003 : Premiere connexion avec credentials temporaires — **P0**

**En tant que** joueur dont le compte a ete cree par le chef,
**Je veux** etre force de renouveler mon mot de passe a la premiere connexion,
**Afin de** securiser mon compte et avoir un mot de passe que je connais.

**Criteres d'acceptation :**
- [ ] Flag `mustChangePassword: true` sur le user cote back
- [ ] A la connexion, si le flag est true, redirection vers `/auth/change-password` avant tout acces
- [ ] Page dediee : ancien mot de passe (celui fourni par le chef), nouveau, confirmation
- [ ] Contraintes minimales sur le nouveau (8 caracteres, different de l'ancien)
- [ ] Apres changement reussi, le flag est mis a false et acces au dashboard
- [ ] Impossible de contourner via URL directe (le ProtectedRoute verifie le flag)

**Notes / edge cases :**
- Si le joueur "oublie" le mot de passe temporaire, l'admin doit pouvoir le regenerer
- Logout force apres changement (pour invalider les sessions actives)

---

### US-JR-004 : Connexion classique — **P0**

**En tant que** joueur,
**Je veux** me connecter avec mon email et mon mot de passe,
**Afin d'** acceder a mes stats et voter.

**Criteres d'acceptation :**
- [ ] Formulaire email + password
- [ ] Erreur claire en cas de credentials incorrects
- [ ] Token JWT stocke en localStorage
- [ ] "Rester connecte" par defaut (token 30j)

---

### US-JR-005 : Connexion avec Google — **P0**

**En tant que** joueur,
**Je veux** me connecter avec mon compte Google,
**Afin d'** eviter de gerer un mot de passe de plus.

**Criteres d'acceptation :**
- [ ] Bouton Google sur login et register
- [ ] Si c'est ma 1re connexion Google : creation d'un compte avec nom / avatar / email Google
- [ ] Si un compte existe deja avec cet email : linkage automatique du googleId
- [ ] Redirection vers dashboard

---

### US-JR-006 : Changer mon mot de passe — **P1**

**En tant que** joueur,
**Je veux** changer mon mot de passe depuis les parametres,
**Afin de** garder mon compte securise.

**Criteres d'acceptation :**
- [ ] Section "Securite" dans Parametres profil
- [ ] Champs : ancien, nouveau, confirmation
- [ ] Confirmation par mail que le mot de passe a ete change

---

### US-JR-007 : Reinitialiser mon mot de passe oublie — **P1**

**En tant que** joueur,
**Je veux** reinitialiser mon mot de passe quand je l'ai oublie,
**Afin de** recuperer l'acces a mon compte sans deranger l'admin.

**Criteres d'acceptation :**
- [ ] Lien "Mot de passe oublie" sur la page login
- [ ] Envoi d'un mail avec un token de reset (valide 1h)
- [ ] Page /reset avec saisie du nouveau mot de passe

---

### US-JR-008 : Deconnexion — **P0**

**En tant que** joueur,
**Je veux** me deconnecter,
**Afin de** proteger mon compte quand je prete mon tel.

**Criteres d'acceptation :**
- [ ] Bouton Deconnexion dans sidebar (desktop) et Parametres (mobile)
- [ ] Suppression du token JWT
- [ ] Redirection vers /auth/login

---

## Epic 2 — Profil et stats

### US-JR-010 : Editer mon profil — **P0**

**En tant que** joueur,
**Je veux** modifier mon surnom, mon avatar, mon email,
**Afin de** personnaliser mon identite dans le groupe.

**Criteres d'acceptation :**
- [ ] Page "Mon profil" editable
- [ ] Upload d'avatar (ou choix d'un preset)
- [ ] Surnom affiche en priorite partout dans l'app
- [ ] Email modifiable (revalidation par mail pour eviter les erreurs)

---

### US-JR-011 : Voir mon profil et mes stats — **P0**

**En tant que** joueur,
**Je veux** consulter ma moyenne, ma forme et mon historique,
**Afin de** suivre ma progression.

**Criteres d'acceptation :**
- [ ] Page profil accessible depuis bottom-nav
- [ ] Carte stats : moyenne globale, moyenne glissante (5 derniers matchs), matchs joues, record personnel
- [ ] Graph evolution de la note
- [ ] Tendance (up / down / stable)

---

### US-JR-012 : Voir le profil d'un autre joueur — **P1**

**En tant que** joueur,
**Je veux** consulter les stats d'un coequipier,
**Afin de** situer son niveau et charrier les copains.

**Criteres d'acceptation :**
- [ ] Click sur un joueur dans le classement -> page profil
- [ ] Affichage identique a mon propre profil (mais sans les actions de modification)

---

### US-JR-013 : Voir le classement du groupe — **P0**

**En tant que** joueur,
**Je veux** consulter le classement complet des joueurs du groupe,
**Afin de** voir qui sont les cracks du moment.

**Criteres d'acceptation :**
- [ ] Page "Classement" accessible depuis la nav
- [ ] Colonnes : position, joueur, moyenne, forme (5m), tendance
- [ ] Tri par defaut : moyenne glissante
- [ ] Recherche par nom / surnom
- [ ] Indicateur visuel pour ma propre ligne

---

### US-JR-014 : Filtrer le classement par periode — **P2**

**En tant que** joueur,
**Je veux** filtrer le classement sur une periode (mois, saison),
**Afin de** voir qui est chaud en ce moment vs sur la duree.

**Criteres d'acceptation :**
- [ ] Filtre "Periode" : 1 mois / 3 mois / 6 mois / saison / all-time
- [ ] Le classement se met a jour en temps reel

---

## Epic 3 — Matchs et convocations

> **Rappel contexte :** les dispos sont gerees sur WhatsApp chaque vendredi. Les joueurs n'ont donc rien a declarer DANS l'app. Quand le chef saisit la liste des 10 retenus, les joueurs selectionnes voient simplement leur match apparaitre comme "tu es convoque".

### US-JR-020 : Voir le prochain match — **P0**

**En tant que** joueur,
**Je veux** voir sur mon dashboard le prochain match prevu,
**Afin de** savoir quand et ou je joue.

**Criteres d'acceptation :**
- [ ] Carte "Prochain match" bien visible sur le dashboard
- [ ] Infos : date, heure, lieu
- [ ] Bouton vers le detail
- [ ] Indicateur clair : "Tu es dans les 10" (convoque) / "Tu n'es pas retenu cette semaine" / "Compo pas encore faite"

---

### US-JR-021 : Etre notifie quand je suis convoque — **P0**

**En tant que** joueur,
**Je veux** recevoir une notification des que le chef me met dans la liste des 10 retenus,
**Afin de** confirmer dans ma tete que je joue effectivement cette semaine (double check avec le vote WhatsApp).

**Criteres d'acceptation :**
- [ ] Notification push/email envoyee au moment ou le chef valide la selection
- [ ] Message : "Tu es convoque pour le match du [date] a [lieu]"
- [ ] Lien direct vers le detail du match
- [ ] Les non-selectionnes ne recoivent pas de notif (evite le bruit)

---

### US-JR-022 : Voir la compo des equipes — **P0**

**En tant que** joueur,
**Je veux** voir qui joue dans mon equipe et dans l'autre,
**Afin de** me projeter dans le match.

**Criteres d'acceptation :**
- [ ] Sur le detail du match, deux cartes Equipe A / Equipe B
- [ ] Avatars + surnoms des joueurs
- [ ] Ma place surlignee
- [ ] Affichage "pas encore compose" si le chef n'a pas fini la compo

---

### US-JR-023 : Voir l'historique de mes matchs — **P1**

**En tant que** joueur,
**Je veux** consulter tous les matchs auxquels j'ai participe,
**Afin de** revoir mes perfs et mon historique.

**Criteres d'acceptation :**
- [ ] Onglet "Mes matchs" sur mon profil
- [ ] Liste chrono inversee : date, lieu, mon equipe, score, ma note
- [ ] Filtre : matchs gagnes / perdus / nuls

---

### US-JR-024 : Signaler un forfait last-minute — **P1**

**En tant que** joueur convoque,
**Je veux** prevenir le chef en 1 clic que je ne pourrai finalement pas venir,
**Afin qu'** il puisse appeler un remplacant a temps (sans que j'aie a le joindre sur WhatsApp).

**Contexte :** Ca ne remplace pas la discussion WhatsApp, c'est juste un declencheur rapide pour alerter le chef dans l'app et qu'il puisse utiliser US-CG-028 (remplacer un joueur).

**Criteres d'acceptation :**
- [ ] Bouton "Je ne peux plus venir" sur le detail du match PLANNED si je suis dans les 10
- [ ] Notification push immediate a tous les admins du groupe
- [ ] Raison optionnelle ("blessure", "boulot", "autre")
- [ ] Action reversible tant que le match n'est pas lance
- [ ] Le chef reste maitre : c'est lui qui valide un remplacement (pas d'auto-swap)

---

## Epic 4 — Votes

### US-JR-030 : Voter pour les joueurs apres un match — **P0**

**En tant que** joueur,
**Je veux** attribuer une note de 1 a 10 a chaque participant (sauf moi),
**Afin de** evaluer la perf de chacun.

**Criteres d'acceptation :**
- [ ] Acces a la page de vote quand le match est en statut FINISHED
- [ ] Liste des joueurs a noter (sans moi sauf si auto-eval activee)
- [ ] Slider 1-10 avec pas de 0.5
- [ ] Progress bar (X / N joueurs notes)
- [ ] Validation impossible tant que tous les joueurs ne sont pas notes
- [ ] Confirmation avant soumission

---

### US-JR-031 : Modifier mes votes avant cloture — **P1**

**En tant que** joueur,
**Je veux** revenir modifier mes votes tant que la phase de vote n'est pas cloturee,
**Afin de** corriger une erreur de jugement a chaud.

**Criteres d'acceptation :**
- [ ] Bouton "Modifier mes votes" sur un match FINISHED ou je ai deja vote
- [ ] Les valeurs precedentes sont pre-remplies
- [ ] Apres modification, upsert en base (pas de doublon)
- [ ] Impossible apres passage en VOTING_CLOSED

---

### US-JR-032 : Voir les resultats du vote — **P0**

**En tant que** joueur,
**Je veux** voir les moyennes obtenues par chaque joueur une fois les votes clotures,
**Afin de** savoir qui a ete elu homme du match.

**Criteres d'acceptation :**
- [ ] Acces a la page resultats uniquement quand match en VOTING_CLOSED
- [ ] Moyennes affichees par joueur, tri decroissant
- [ ] Nombre de voteurs affiche
- [ ] Le meilleur joueur est mis en avant (couronne / badge)

---

### US-JR-033 : Etre relance pour voter — **P1**

**En tant que** joueur,
**Je veux** recevoir un rappel si j'ai oublie de voter,
**Afin de** ne pas manquer la fenetre de vote.

**Criteres d'acceptation :**
- [ ] Rappel auto 24h apres la fin du match
- [ ] Rappel 2h avant la cloture
- [ ] Le rappel disparait si je vote
- [ ] Parametrable dans mon profil

---

## Epic 5 — Multi-groupes

### US-JR-040 : Changer de groupe actif — **P1**

**En tant que** joueur membre de plusieurs groupes,
**Je veux** basculer rapidement entre mes groupes,
**Afin de** consulter les stats et matchs du bon contexte.

**Criteres d'acceptation :**
- [ ] Selecteur de groupe dans sidebar / header
- [ ] Le groupe actif est persiste en localStorage
- [ ] Toutes les pages (dashboard, matchs, classement) se mettent a jour
- [ ] Les stats sont bien cloisonnees par groupe

---

### US-JR-041 : Quitter un groupe — **P1**

**En tant que** joueur,
**Je veux** quitter un groupe sans que ca affecte mes autres groupes,
**Afin de** sortir d'un groupe inactif ou auquel je ne participe plus.

**Criteres d'acceptation :**
- [ ] Bouton "Quitter le groupe" dans les parametres
- [ ] Confirmation
- [ ] Mes stats historiques restent visibles aux autres membres du groupe
- [ ] Je ne suis plus dans les convocations futures
- [ ] Si j'etais le seul ADMIN, blocage + invitation a transferer la propriete d'abord
