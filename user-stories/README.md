# User Stories — Foot2Vote

Ce dossier contient les user stories de Foot2Vote, organisees par perspective.

## Structure

- **[chef-de-groupe.md](./chef-de-groupe.md)** — Stories du chef de groupe (admin). Il gere les sessions, lance les matchs, compose les equipes, saisit les scores.
- **[joueur.md](./joueur.md)** — Stories du joueur regulier. Il repond aux convocations, joue et vote.
- **[idees-originales.md](./idees-originales.md)** — Stories bonus / idees creatives pour enrichir l'experience (gamification, fair-play, logistique, IA...).

## Contexte metier

Foot2Vote est une app pour groupes de foot amateur qui jouent regulierement ensemble (ex. futsal du lundi soir). Les specificites cles :

1. **Les disponibilites se gerent HORS de l'app.** Chaque vendredi, un vote "je participe / je participe pas" est lance sur le groupe WhatsApp pour le match du lundi suivant. Les **10 premiers qui repondent OUI** sont retenus. L'app Foot2Vote ne gere donc PAS de systeme de sondage de dispo : elle prend en entree une liste de 10 joueurs deja selectionnes et se concentre sur la composition d'equipes, le score et les votes post-match.
2. **Chaque session est unique.** Les 10 joueurs presents varient d'une semaine a l'autre. L'app ne doit JAMAIS supposer que l'effectif est stable.
3. **Les equipes sont recomposees a chaque match.** La compo A/B (5 vs 5) change a chaque session. Les stats d'un joueur sont individuelles, pas liees a une "equipe fixe".
4. **Deux modes d'onboarding :**
   - Le joueur s'inscrit lui-meme avec un code d'invitation partage par le chef.
   - Le chef cree un compte pour le joueur et lui transmet un mot de passe temporaire. A la premiere connexion, le joueur DOIT le renouveler.
5. **Le chef de groupe** est responsable de tout le cycle de vie d'un match : creation, saisie de la liste des 10 retenus, composition, lancement, score, cloture des votes.
6. **Les joueurs** votent pour noter leurs coequipiers et adversaires apres chaque match. Les notes alimentent un classement et un algorithme d'equilibrage.

### Flux type d'une semaine

| Jour | Qui | Action | Ou |
|------|-----|--------|-----|
| Vendredi | Chef | Lance le vote WhatsApp "qui joue lundi ?" | WhatsApp |
| Vendredi-Dimanche | Joueurs | Repondent oui/non | WhatsApp |
| Dimanche soir | Chef | Saisit les 10 retenus dans Foot2Vote | App |
| Dimanche soir | Chef | Genere / ajuste la compo A vs B | App |
| Lundi | Tous | Le match a lieu | Terrain |
| Lundi soir | Chef | Saisit le score → ouvre les votes | App |
| Lundi-Mardi | Joueurs | Votent pour noter les autres | App |
| Mardi | Chef | Cloture les votes (ou auto 48h) | App |

## Format des stories

Chaque story suit le format standard :

```
### US-XXX-000 : Titre court

**En tant que** [role],
**Je veux** [action],
**Afin de** [benefice metier].

**Criteres d'acceptation :**
- [ ] Critere 1
- [ ] Critere 2

**Notes / edge cases :** (optionnel)
```

## Conventions de nommage

- `US-CG-xxx` — User Story Chef de Groupe
- `US-JR-xxx` — User Story Joueur
- `US-OR-xxx` — User Story Originale / bonus

## Priorites

- **P0** — MVP : bloquant, doit etre dans la v1
- **P1** — Important : dans les 3 premieres iterations
- **P2** — Nice to have : backlog
- **P3** — Exploration : a challenger avant dev
