import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { mockPlayerStats } from "@/src/lib/mock-data"
import { Users, Shuffle, CheckCircle2 } from "lucide-react"

export function BalancePage() {
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>(
    mockPlayerStats.slice(0, 10).map(s => s.user.id) // Pre-select 10 for mock
  )
  
  const [teamA, setTeamA] = useState<typeof mockPlayerStats>([])
  const [teamB, setTeamB] = useState<typeof mockPlayerStats>([])

  const togglePlayer = (id: string) => {
    setSelectedPlayers(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  const generateTeams = () => {
    const playersToBalance = mockPlayerStats
      .filter(s => selectedPlayers.includes(s.user.id))
      .sort((a, b) => b.averageRating - a.averageRating) // Sort by rating desc

    const newTeamA: typeof mockPlayerStats = []
    const newTeamB: typeof mockPlayerStats = []
    
    let sumA = 0
    let sumB = 0

    // Simple greedy algorithm for balancing
    playersToBalance.forEach(player => {
      if (sumA <= sumB && newTeamA.length < 5) {
        newTeamA.push(player)
        sumA += player.averageRating
      } else if (newTeamB.length < 5) {
        newTeamB.push(player)
        sumB += player.averageRating
      } else {
        newTeamA.push(player)
        sumA += player.averageRating
      }
    })

    setTeamA(newTeamA)
    setTeamB(newTeamB)
    setStep(2)
  }

  const avgA = teamA.length ? teamA.reduce((acc, p) => acc + p.averageRating, 0) / teamA.length : 0
  const avgB = teamB.length ? teamB.reduce((acc, p) => acc + p.averageRating, 0) / teamB.length : 0
  const diff = Math.abs(avgA - avgB)

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Équilibrage</h1>
      </div>

      {step === 1 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Sélection des joueurs</CardTitle>
              <CardDescription>
                Sélectionnez les 10 joueurs présents pour le match ({selectedPlayers.length}/10)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mockPlayerStats.map((stat) => {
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
                disabled={selectedPlayers.length !== 10}
                onClick={generateTeams}
              >
                <Shuffle className="mr-2 h-5 w-5" />
                Générer les équipes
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
              Écart : {diff.toFixed(2)}
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Moyenne B</div>
              <div className="text-2xl font-bold text-secondary-foreground">{avgB.toFixed(2)}</div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-primary/50">
              <CardHeader className="bg-primary/5 rounded-t-xl pb-4">
                <CardTitle className="text-center">Équipe A</CardTitle>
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
                <CardTitle className="text-center">Équipe B</CardTitle>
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
              <Button className="w-2/3 h-12 text-lg">
                <Users className="mr-2 h-5 w-5" />
                Créer le match
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
