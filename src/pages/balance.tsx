import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import type { PlayerStats } from "@/src/lib/types"
import { Users, Shuffle, CheckCircle2, Loader2 } from "lucide-react"

export function BalancePage() {
  const { activeGroupId } = useAuth()
  const navigate = useNavigate()
  const [allPlayers, setAllPlayers] = useState<PlayerStats[]>([])
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([])
  const [teamA, setTeamA] = useState<PlayerStats[]>([])
  const [teamB, setTeamB] = useState<PlayerStats[]>([])
  const [avgA, setAvgA] = useState(0)
  const [avgB, setAvgB] = useState(0)
  const [balancing, setBalancing] = useState(false)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (!activeGroupId) return
    setLoading(true)
    api.getPlayers(activeGroupId).then((res) => {
      setAllPlayers(res.players)
      setSelectedPlayers(res.players.slice(0, 10).map((s) => s.user.id))
    }).finally(() => setLoading(false))
  }, [activeGroupId])

  const togglePlayer = (id: string) => {
    setSelectedPlayers((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const generateTeams = async () => {
    if (!activeGroupId) return
    setBalancing(true)
    try {
      const res = await api.balanceTeams(activeGroupId, selectedPlayers)
      setTeamA(res.teamA)
      setTeamB(res.teamB)
      setAvgA(res.avgA)
      setAvgB(res.avgB)
      setStep(2)
    } finally {
      setBalancing(false)
    }
  }

  const handleCreateMatch = async () => {
    if (!activeGroupId) return
    setCreating(true)
    try {
      const teams = {
        A: teamA.map((p) => p.user.id),
        B: teamB.map((p) => p.user.id),
      }
      await api.createMatch({
        groupId: activeGroupId,
        date: new Date().toISOString(),
        location: "A definir",
        playerIds: selectedPlayers,
        teams,
      })
      navigate("/matches")
    } finally {
      setCreating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const diff = Math.abs(avgA - avgB)

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Equilibrage</h1>
      </div>

      {step === 1 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Selection des joueurs</CardTitle>
              <CardDescription>
                Selectionnez les joueurs presents pour le match ({selectedPlayers.length} selectionnes)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {allPlayers.map((stat) => {
                  const isSelected = selectedPlayers.includes(stat.user.id)
                  return (
                    <div
                      key={stat.user.id}
                      onClick={() => togglePlayer(stat.user.id)}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-5 w-5 rounded-full border flex items-center justify-center ${isSelected ? "bg-primary border-primary" : "border-muted-foreground"}`}>
                          {isSelected && <CheckCircle2 className="h-3 w-3 text-primary-foreground" />}
                        </div>
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                            {stat.user.nickname?.substring(0, 2).toUpperCase() || stat.user.name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{stat.user.nickname || stat.user.name}</span>
                      </div>
                      <span className="text-sm font-bold text-muted-foreground">{stat.averageRating.toFixed(1)}</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <div className="fixed bottom-16 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t md:bottom-0 md:left-64">
            <div className="container max-w-5xl mx-auto">
              <Button
                className="w-full h-12 text-lg"
                disabled={selectedPlayers.length < 2 || balancing}
                onClick={generateTeams}
              >
                {balancing ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                  <>
                    <Shuffle className="mr-2 h-5 w-5" />
                    Generer les equipes
                  </>
                )}
              </Button>
            </div>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="flex items-center justify-center gap-4 py-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Moyenne A</div>
              <div className="text-2xl font-bold text-primary">{avgA.toFixed(2)}</div>
            </div>
            <div className="px-4 py-2 bg-muted rounded-full text-sm font-medium">
              Ecart : {diff.toFixed(2)}
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Moyenne B</div>
              <div className="text-2xl font-bold text-secondary-foreground">{avgB.toFixed(2)}</div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-primary/50">
              <CardHeader className="bg-primary/5 rounded-t-xl pb-4">
                <CardTitle className="text-center">Equipe A</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {teamA.map((stat) => (
                    <div key={stat.user.id} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {stat.user.nickname?.substring(0, 2).toUpperCase() || stat.user.name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{stat.user.nickname || stat.user.name}</span>
                      </div>
                      <span className="text-sm font-bold text-muted-foreground">{stat.averageRating.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-secondary">
              <CardHeader className="bg-secondary/20 rounded-t-xl pb-4">
                <CardTitle className="text-center">Equipe B</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {teamB.map((stat) => (
                    <div key={stat.user.id} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className="bg-secondary text-secondary-foreground">
                            {stat.user.nickname?.substring(0, 2).toUpperCase() || stat.user.name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{stat.user.nickname || stat.user.name}</span>
                      </div>
                      <span className="text-sm font-bold text-muted-foreground">{stat.averageRating.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="fixed bottom-16 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t md:bottom-0 md:left-64 flex gap-4">
            <div className="container max-w-5xl mx-auto flex gap-4">
              <Button variant="outline" className="w-1/3 h-12" onClick={() => setStep(1)}>
                Retour
              </Button>
              <Button className="w-2/3 h-12 text-lg" onClick={handleCreateMatch} disabled={creating}>
                {creating ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                  <>
                    <Users className="mr-2 h-5 w-5" />
                    Creer le match
                  </>
                )}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
