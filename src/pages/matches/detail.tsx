import { useCallback, useEffect, useState } from "react"
import { useNavigate, useParams, Link } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card"
import { Badge } from "@/src/components/ui/badge"
import { Button } from "@/src/components/ui/button"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { Input } from "@/src/components/ui/input"
import { Label } from "@/src/components/ui/label"
import { Textarea } from "@/src/components/ui/textarea"
import { Modal } from "@/src/components/ui/modal"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import type { Match, MatchPlayer, MatchResult } from "@/src/lib/types"
import { format, parseISO } from "date-fns"
import { fr } from "date-fns/locale"
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Calendar,
  Copy,
  Flag,
  Loader2,
  MapPin,
  Play,
  RefreshCw,
  ShieldCheck,
  Trophy,
} from "lucide-react"

export function MatchDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, groups, activeGroupId } = useAuth()
  const activeGroup = groups.find((g) => g.id === activeGroupId)
  const isAdmin = activeGroup?.role === "ADMIN"

  const [match, setMatch] = useState<Match | null>(null)
  const [players, setPlayers] = useState<MatchPlayer[]>([])
  const [results, setResults] = useState<MatchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [scoreA, setScoreA] = useState<string>("")
  const [scoreB, setScoreB] = useState<string>("")

  const [cancelModal, setCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState("")

  const [forfaitModal, setForfaitModal] = useState(false)
  const [forfaitReason, setForfaitReason] = useState("")

  const [replaceModal, setReplaceModal] = useState<{ outUserId: string; outName: string } | null>(null)

  const refresh = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const res = await api.getMatch(id)
      setMatch(res.match)
      setPlayers(res.match.players)
      setScoreA(res.match.scoreTeamA != null ? String(res.match.scoreTeamA) : "")
      setScoreB(res.match.scoreTeamB != null ? String(res.match.scoreTeamB) : "")
      if (res.match.status === "VOTING_CLOSED") {
        const r = await api.getMatchResults(id)
        setResults(r.results)
      }
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    refresh()
  }, [refresh])

  if (loading || !match) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const starters = players.filter((p) => p.role === "STARTER")
  const substitutes = players
    .filter((p) => p.role === "SUBSTITUTE" && !p.forfait)
    .sort((a, b) => (a.substituteOrder ?? 0) - (b.substituteOrder ?? 0))
  const forfaits = players.filter((p) => p.forfait)
  const teamA = starters.filter((mp) => mp.team === "A")
  const teamB = starters.filter((mp) => mp.team === "B")

  const mySelf = players.find((p) => p.userId === user?.id)
  const iAmStarter = mySelf?.role === "STARTER" && !mySelf.forfait

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PLANNED":
        return <Badge variant="outline" className="border-blue-500 text-blue-500">Prevu</Badge>
      case "IN_PROGRESS":
        return <Badge variant="outline" className="border-yellow-500 text-yellow-500 animate-pulse">En cours</Badge>
      case "FINISHED":
        return <Badge variant="destructive">Votes en cours</Badge>
      case "VOTING_CLOSED":
        return <Badge variant="secondary">Termine</Badge>
      case "CANCELLED":
        return <Badge variant="outline" className="border-destructive text-destructive">Annule</Badge>
      default:
        return null
    }
  }

  const getPlayerRating = (userId: string) => results.find((r) => r.userId === userId)?.averageRating

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true)
    try {
      await fn()
      await refresh()
    } finally {
      setBusy(false)
    }
  }

  const handleLaunch = () => run(() => api.updateMatch(match.id, { status: "IN_PROGRESS" }))
  const handleSaveScore = () => {
    const a = Number(scoreA)
    const b = Number(scoreB)
    if (Number.isNaN(a) || Number.isNaN(b) || a < 0 || b < 0) return
    return run(() => api.updateMatch(match.id, { scoreTeamA: a, scoreTeamB: b, status: "FINISHED" }))
  }
  const handleCloseVotes = () => run(() => api.updateMatch(match.id, { status: "VOTING_CLOSED" }))
  const handleDuplicate = async () => {
    setBusy(true)
    try {
      const res = await api.duplicateMatch(match.id)
      navigate(`/matches/${res.match.id}`)
    } finally {
      setBusy(false)
    }
  }
  const handleCancel = async () => {
    setCancelModal(false)
    await run(() => api.updateMatch(match.id, { status: "CANCELLED", cancellationReason: cancelReason }))
    setCancelReason("")
  }
  const handleForfait = async () => {
    setForfaitModal(false)
    await run(() => api.declareForfait(match.id, forfaitReason))
    setForfaitReason("")
  }
  const handleCancelForfait = () => run(() => api.cancelForfait(match.id))
  const handleReplace = async (inUserId: string) => {
    if (!replaceModal) return
    setReplaceModal(null)
    await run(() => api.replacePlayer(match.id, replaceModal.outUserId, inUserId))
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/matches">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Details du match</h1>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center text-center space-y-4">
            {getStatusBadge(match.status)}
            <div className="space-y-1">
              <h2 className="text-lg font-semibold capitalize">
                {format(parseISO(match.date), "EEEE d MMMM yyyy", { locale: fr })}
              </h2>
              <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" /> {format(parseISO(match.date), "HH:mm")}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {match.location}
                </span>
              </div>
            </div>

            {match.cancellationReason && (
              <div className="text-sm text-destructive flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                {match.cancellationReason}
              </div>
            )}

            {match.scoreTeamA !== undefined && match.scoreTeamB !== undefined && match.status !== "CANCELLED" && (
              <div className="flex items-center justify-center gap-8 py-4 w-full max-w-sm">
                <div className="flex flex-col items-center">
                  <span className="text-sm font-medium text-muted-foreground mb-2">Equipe A</span>
                  <span className="text-5xl font-black">{match.scoreTeamA}</span>
                </div>
                <div className="text-2xl font-bold text-muted-foreground">-</div>
                <div className="flex flex-col items-center">
                  <span className="text-sm font-medium text-muted-foreground mb-2">Equipe B</span>
                  <span className="text-5xl font-black">{match.scoreTeamB}</span>
                </div>
              </div>
            )}

            {match.status === "FINISHED" && iAmStarter && (
              <Button size="lg" className="w-full max-w-sm mt-4" asChild>
                <Link to={`/matches/${match.id}/vote`}>Voter pour les joueurs</Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Player forfait */}
      {iAmStarter && match.status === "PLANNED" && (
        <Card className="border-orange-500/40">
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">Tu ne peux plus venir ?</p>
              <p className="text-xs text-muted-foreground">Previens les admins en 1 clic pour qu'ils trouvent un remplacant.</p>
            </div>
            <Button variant="outline" className="border-orange-500 text-orange-500 hover:bg-orange-500/10" onClick={() => setForfaitModal(true)}>
              <Flag className="mr-2 h-4 w-4" />
              Forfait
            </Button>
          </CardContent>
        </Card>
      )}

      {mySelf?.forfait && (
        <Card className="border-orange-500/40 bg-orange-500/5">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-orange-500">
              <Flag className="h-4 w-4" />
              Tu as declare forfait {mySelf.forfaitReason && `— ${mySelf.forfaitReason}`}
            </div>
            {match.status === "PLANNED" && (
              <Button variant="ghost" size="sm" onClick={handleCancelForfait} disabled={busy}>
                Annuler
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Admin actions */}
      {isAdmin && match.status !== "CANCELLED" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Actions admin</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {match.status === "PLANNED" && (
              <Button onClick={handleLaunch} disabled={busy} className="w-full">
                <Play className="mr-2 h-4 w-4" />
                Lancer le match
              </Button>
            )}

            {(match.status === "IN_PROGRESS" || match.status === "FINISHED") && (
              <div className="space-y-2">
                <Label>Score final</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    value={scoreA}
                    onChange={(e) => setScoreA(e.target.value)}
                    placeholder="A"
                  />
                  <span className="text-muted-foreground">-</span>
                  <Input
                    type="number"
                    min={0}
                    value={scoreB}
                    onChange={(e) => setScoreB(e.target.value)}
                    placeholder="B"
                  />
                  <Button onClick={handleSaveScore} disabled={busy}>
                    Valider
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Apres validation, le match passe en "Votes en cours".
                </p>
              </div>
            )}

            {match.status === "FINISHED" && (
              <Button variant="outline" onClick={handleCloseVotes} disabled={busy} className="w-full">
                <ShieldCheck className="mr-2 h-4 w-4" />
                Cloturer les votes
              </Button>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={handleDuplicate} disabled={busy} className="flex-1">
                <Copy className="mr-2 h-4 w-4" />
                Dupliquer pour la semaine prochaine
              </Button>
              {(match.status === "PLANNED" || match.status === "IN_PROGRESS") && (
                <Button
                  variant="outline"
                  onClick={() => setCancelModal(true)}
                  disabled={busy}
                  className="flex-1 border-destructive/50 text-destructive hover:bg-destructive/10"
                >
                  <Ban className="mr-2 h-4 w-4" />
                  Annuler le match
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <TeamCard
          title="Equipe A"
          players={teamA}
          rating={getPlayerRating}
          showReplace={isAdmin && (match.status === "PLANNED" || match.status === "IN_PROGRESS")}
          onReplace={(mp) => setReplaceModal({ outUserId: mp.userId, outName: mp.user.nickname || mp.user.name })}
          color="primary"
          votingClosed={match.status === "VOTING_CLOSED"}
        />
        <TeamCard
          title="Equipe B"
          players={teamB}
          rating={getPlayerRating}
          showReplace={isAdmin && (match.status === "PLANNED" || match.status === "IN_PROGRESS")}
          onReplace={(mp) => setReplaceModal({ outUserId: mp.userId, outName: mp.user.nickname || mp.user.name })}
          color="secondary"
          votingClosed={match.status === "VOTING_CLOSED"}
        />
      </div>

      {substitutes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Remplacants ({substitutes.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {substitutes.map((mp, idx) => (
                <div key={mp.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-full bg-orange-500/20 text-orange-500 flex items-center justify-center text-xs font-bold">
                      {idx + 1}
                    </div>
                    <Avatar>
                      <AvatarFallback className="bg-secondary text-secondary-foreground">
                        {(mp.user.nickname || mp.user.name).substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{mp.user.nickname || mp.user.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {forfaits.length > 0 && isAdmin && (
        <Card className="border-orange-500/40">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Flag className="h-4 w-4 text-orange-500" />
              Forfaits ({forfaits.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {forfaits.map((mp) => (
                <div key={mp.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-muted text-muted-foreground">
                        {(mp.user.nickname || mp.user.name).substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{mp.user.nickname || mp.user.name}</p>
                      {mp.forfaitReason && <p className="text-xs text-muted-foreground">{mp.forfaitReason}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {match.status === "VOTING_CLOSED" && results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              Classement du match
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {results.map((r, idx) => (
                <div key={r.userId} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-6 text-center font-bold text-muted-foreground">{idx + 1}</div>
                    <Avatar>
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {(r.user.nickname || r.user.name).substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{r.user.nickname || r.user.name}</span>
                  </div>
                  <div className="font-bold text-primary">{r.averageRating.toFixed(1)}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      <Modal open={cancelModal} onClose={() => setCancelModal(false)} title="Annuler le match ?">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Les joueurs convoques seront avertis. Aucune stat ne sera impactee.
          </p>
          <div className="space-y-2">
            <Label htmlFor="cancelReason">Raison (optionnel)</Label>
            <Textarea
              id="cancelReason"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Pluie, terrain indispo..."
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setCancelModal(false)}>
              Retour
            </Button>
            <Button variant="destructive" onClick={handleCancel} disabled={busy}>
              Confirmer l'annulation
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={forfaitModal} onClose={() => setForfaitModal(false)} title="Declarer forfait">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Les admins seront prevenus et pourront appeler un remplacant.
          </p>
          <div className="space-y-2">
            <Label htmlFor="forfaitReason">Raison (optionnel)</Label>
            <Input
              id="forfaitReason"
              value={forfaitReason}
              onChange={(e) => setForfaitReason(e.target.value)}
              placeholder="Blessure, boulot..."
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setForfaitModal(false)}>
              Retour
            </Button>
            <Button onClick={handleForfait} disabled={busy}>
              Confirmer
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={replaceModal !== null}
        onClose={() => setReplaceModal(null)}
        title={replaceModal ? `Remplacer ${replaceModal.outName}` : ""}
      >
        <div className="space-y-4">
          {substitutes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucun remplacant prevu. Il faut d'abord en ajouter via la creation du match ou choisir manuellement un membre du groupe.
            </p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">Choisis le remplacant a faire entrer :</p>
              <div className="divide-y">
                {substitutes.map((sub) => (
                  <button
                    key={sub.id}
                    className="flex items-center justify-between w-full p-3 hover:bg-accent/50 rounded-lg"
                    onClick={() => handleReplace(sub.userId)}
                    disabled={busy}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-orange-500/10 text-orange-500">
                          {(sub.user.nickname || sub.user.name).substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{sub.user.nickname || sub.user.name}</span>
                    </div>
                    <RefreshCw className="h-4 w-4 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  )
}

function TeamCard({
  title,
  players,
  rating,
  showReplace,
  onReplace,
  color,
  votingClosed,
}: {
  title: string
  players: MatchPlayer[]
  rating: (userId: string) => number | undefined
  showReplace: boolean
  onReplace: (mp: MatchPlayer) => void
  color: "primary" | "secondary"
  votingClosed: boolean
}) {
  const headerClass = color === "primary" ? "bg-primary/5" : "bg-secondary/20"
  const avatarClass = color === "primary" ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground"

  return (
    <Card>
      <CardHeader className={`${headerClass} rounded-t-xl border-b`}>
        <CardTitle className="text-center">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y">
          {players.map((mp) => {
            const r = rating(mp.userId)
            return (
              <div key={mp.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className={avatarClass}>
                      {(mp.user.nickname || mp.user.name).substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{mp.user.nickname || mp.user.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  {votingClosed && r !== undefined && (
                    <Badge variant="secondary" className="text-sm px-2 py-1">
                      {r.toFixed(1)}
                    </Badge>
                  )}
                  {showReplace && (
                    <Button variant="ghost" size="icon" onClick={() => onReplace(mp)}>
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
