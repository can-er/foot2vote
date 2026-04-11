import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import type { Group, Match, PlayerStats } from "@/src/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"
import { Input } from "@/src/components/ui/input"
import { Label } from "@/src/components/ui/label"
import { Textarea } from "@/src/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { ArrowLeft, CheckCircle2, Clipboard, Loader2, RotateCcw, Search, Users } from "lucide-react"

type Step = "info" | "starters" | "substitutes"

export function MatchNewPage() {
  const { activeGroupId, groups } = useAuth()
  const navigate = useNavigate()

  const activeGroup = groups.find((g) => g.id === activeGroupId) as (Group & { role: string }) | undefined
  const teamSize = activeGroup?.teamSize ?? 5
  const requiredPlayers = teamSize * 2

  const [step, setStep] = useState<Step>("info")
  const [date, setDate] = useState<string>(() => {
    const d = new Date()
    d.setDate(d.getDate() + 7)
    d.setHours(20, 0, 0, 0)
    return d.toISOString().slice(0, 16)
  })
  const [location, setLocation] = useState("")

  const [players, setPlayers] = useState<PlayerStats[]>([])
  const [lastMatchPlayerIds, setLastMatchPlayerIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  const [starters, setStarters] = useState<string[]>([])
  const [substitutes, setSubstitutes] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [pasteMode, setPasteMode] = useState(false)
  const [pasteText, setPasteText] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!activeGroupId) return
    setLoading(true)
    Promise.all([api.getPlayers(activeGroupId), api.getMatches(activeGroupId)])
      .then(([playerRes, matchRes]) => {
        setPlayers(playerRes.players)
        const previousCompleted = matchRes.matches.find(
          (m: Match) => m.status === "VOTING_CLOSED" || m.status === "FINISHED"
        )
        if (previousCompleted) {
          return api.getMatch(previousCompleted.id).then((res) => {
            setLastMatchPlayerIds(
              res.match.players.filter((p) => p.role === "STARTER").map((p) => p.userId)
            )
          })
        }
      })
      .finally(() => setLoading(false))
  }, [activeGroupId])

  const filteredPlayers = useMemo(() => {
    const query = search.toLowerCase()
    return players.filter((p) => {
      const name = (p.user.nickname || p.user.name).toLowerCase()
      return name.includes(query) || p.user.name.toLowerCase().includes(query)
    })
  }, [players, search])

  const handleToggleStarter = (id: string) => {
    setStarters((prev) => {
      if (prev.includes(id)) return prev.filter((p) => p !== id)
      if (prev.length >= requiredPlayers) return prev
      return [...prev, id]
    })
    setSubstitutes((prev) => prev.filter((p) => p !== id))
  }

  const handleToggleSub = (id: string) => {
    if (starters.includes(id)) return
    setSubstitutes((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  const handleReuseLastLineup = () => {
    if (lastMatchPlayerIds.length === 0) return
    setStarters(lastMatchPlayerIds.slice(0, requiredPlayers))
  }

  const handlePaste = () => {
    const tokens = pasteText
      .split(/[\n,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)

    const matched: string[] = []
    for (const token of tokens) {
      const hit = players.find((p) => {
        const name = (p.user.nickname || p.user.name).toLowerCase()
        return name === token || name.startsWith(token) || p.user.name.toLowerCase().includes(token)
      })
      if (hit && !matched.includes(hit.user.id)) matched.push(hit.user.id)
      if (matched.length >= requiredPlayers) break
    }
    setStarters(matched)
    setPasteMode(false)
    setPasteText("")
  }

  const handleCreate = async () => {
    if (!activeGroupId) return
    setError("")
    if (starters.length !== requiredPlayers) {
      setError(`Il faut exactement ${requiredPlayers} titulaires (${teamSize}v${teamSize}).`)
      return
    }
    if (!location.trim()) {
      setError("Le lieu est requis.")
      return
    }
    setSubmitting(true)
    try {
      const res = await api.createMatch({
        groupId: activeGroupId,
        date: new Date(date).toISOString(),
        location: location.trim(),
        playerIds: starters,
        substituteIds: substitutes,
      })
      navigate(`/matches/${res.match.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-32">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/matches">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Nouveau match</h1>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <StepBadge active={step === "info"} done={step !== "info"} label="1. Infos" />
        <div className="h-px flex-1 bg-border" />
        <StepBadge
          active={step === "starters"}
          done={step === "substitutes"}
          label={`2. ${requiredPlayers} titulaires`}
        />
        <div className="h-px flex-1 bg-border" />
        <StepBadge active={step === "substitutes"} done={false} label="3. Remplacants" />
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg">{error}</div>
      )}

      {step === "info" && (
        <Card>
          <CardHeader>
            <CardTitle>Quand et ou ?</CardTitle>
            <CardDescription>
              Format : {teamSize}v{teamSize} ({requiredPlayers} joueurs titulaires)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date et heure</Label>
              <Input id="date" type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Lieu</Label>
              <Input
                id="location"
                placeholder="UrbanSoccer Courbevoie"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <Button className="w-full" disabled={!location.trim()} onClick={() => setStep("starters")}>
              Continuer
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "starters" && (
        <Card>
          <CardHeader>
            <CardTitle>
              Joueurs retenus ({starters.length}/{requiredPlayers})
            </CardTitle>
            <CardDescription>
              Selectionne les joueurs qui ont dit oui sur WhatsApp. Les plus reguliers sont en haut.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {lastMatchPlayerIds.length > 0 && (
                <Button variant="outline" size="sm" onClick={handleReuseLastLineup}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reprendre la compo precedente
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setPasteMode((v) => !v)
                  setPasteText("")
                }}
              >
                <Clipboard className="mr-2 h-4 w-4" />
                {pasteMode ? "Annuler" : "Coller une liste"}
              </Button>
              {starters.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setStarters([])}>
                  Reset
                </Button>
              )}
            </div>

            {pasteMode && (
              <div className="space-y-2 rounded-lg border p-3 bg-muted/30">
                <Label className="text-xs text-muted-foreground">
                  Colle ici les noms (separes par virgule ou retour a la ligne)
                </Label>
                <Textarea
                  rows={4}
                  placeholder="Yass, Kev, El Maestro, Mido, Tom, Doums, Lulu, K, Ju, Oms"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                />
                <Button size="sm" onClick={handlePaste}>
                  Parser et pre-remplir
                </Button>
              </div>
            )}

            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-8"
                placeholder="Rechercher un joueur..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[50vh] overflow-auto pr-1">
              {filteredPlayers.map((p) => {
                const selected = starters.includes(p.user.id)
                const order = selected ? starters.indexOf(p.user.id) + 1 : null
                return (
                  <div
                    key={p.user.id}
                    onClick={() => handleToggleStarter(p.user.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                      selected ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          selected ? "bg-primary text-primary-foreground" : "border border-muted-foreground text-muted-foreground"
                        }`}
                      >
                        {selected ? order : ""}
                      </div>
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                          {(p.user.nickname || p.user.name).substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium truncate">{p.user.nickname || p.user.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {p.matchesPlayed}m · {p.averageRating.toFixed(1)}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep("info")}>
                Retour
              </Button>
              <Button
                className="flex-1"
                disabled={starters.length !== requiredPlayers}
                onClick={() => setStep("substitutes")}
              >
                Suivant
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "substitutes" && (
        <Card>
          <CardHeader>
            <CardTitle>Remplacants ({substitutes.length})</CardTitle>
            <CardDescription>
              Optionnel. Liste ordonnee : le premier sera appele en priorite en cas de forfait.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[50vh] overflow-auto pr-1">
              {players
                .filter((p) => !starters.includes(p.user.id))
                .map((p) => {
                  const selected = substitutes.includes(p.user.id)
                  const order = selected ? substitutes.indexOf(p.user.id) + 1 : null
                  return (
                    <div
                      key={p.user.id}
                      onClick={() => handleToggleSub(p.user.id)}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                        selected ? "border-orange-500 bg-orange-500/10" : "border-border hover:border-orange-500/50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            selected ? "bg-orange-500 text-white" : "border border-muted-foreground text-muted-foreground"
                          }`}
                        >
                          {selected ? order : ""}
                        </div>
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                            {(p.user.nickname || p.user.name).substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium truncate">{p.user.nickname || p.user.name}</span>
                      </div>
                    </div>
                  )
                })}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep("starters")}>
                Retour
              </Button>
              <Button className="flex-1" disabled={submitting} onClick={handleCreate}>
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Users className="mr-2 h-4 w-4" />
                    Creer le match
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function StepBadge({ active, done, label }: { active: boolean; done: boolean; label: string }) {
  return (
    <div
      className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap ${
        active
          ? "bg-primary text-primary-foreground"
          : done
          ? "bg-primary/20 text-primary"
          : "bg-muted text-muted-foreground"
      }`}
    >
      {done && <CheckCircle2 className="h-3 w-3" />}
      {label}
    </div>
  )
}
