import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"
import { Badge } from "@/src/components/ui/badge"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { Calendar, MapPin, TrendingUp, TrendingDown, Minus, ChevronRight, Users, Activity, Loader2 } from "lucide-react"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import type { Match, PlayerStats } from "@/src/lib/types"
import { format, parseISO } from "date-fns"
import { fr } from "date-fns/locale"

export function DashboardPage() {
  const { activeGroupId, groups } = useAuth()
  const activeGroup = groups.find((g) => g.id === activeGroupId)
  const [matches, setMatches] = useState<Match[]>([])
  const [players, setPlayers] = useState<PlayerStats[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!activeGroupId) return
    setLoading(true)
    Promise.all([
      api.getMatches(activeGroupId),
      api.getPlayers(activeGroupId),
    ]).then(([matchRes, playerRes]) => {
      setMatches(matchRes.matches)
      setPlayers(playerRes.players)
    }).finally(() => setLoading(false))
  }, [activeGroupId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const nextMatch = matches.find(m => m.status === "PLANNED")
  const lastMatch = matches.find(m => m.status === "FINISHED" || m.status === "VOTING_CLOSED")
  const topPlayers = players.slice(0, 5)
  const playedCount = matches.filter(m => m.status !== "PLANNED").length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Tableau de bord</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Joueurs actifs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{players.length}</div>
            <p className="text-xs text-muted-foreground">Dans le groupe {activeGroup?.name}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Matchs joues</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{playedCount}</div>
            <p className="text-xs text-muted-foreground">Depuis la creation</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {nextMatch && (
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="h-5 w-5 text-primary" />
                Prochain match
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-lg capitalize">
                    {format(parseISO(nextMatch.date), "EEEE d MMMM", { locale: fr })}
                  </p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" /> {nextMatch.location}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">
                    {format(parseISO(nextMatch.date), "HH:mm")}
                  </p>
                </div>
              </div>
              <Button className="w-full" asChild>
                <Link to={`/matches/${nextMatch.id}`}>Voir les details</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {lastMatch && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Dernier match</CardTitle>
              {lastMatch.status === "FINISHED" && (
                <Badge variant="destructive" className="animate-pulse">Votes en cours</Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2">
                <div className="flex flex-col items-center">
                  <span className="text-sm font-medium text-muted-foreground mb-1">Equipe A</span>
                  <span className="text-3xl font-black">{lastMatch.scoreTeamA}</span>
                </div>
                <div className="text-muted-foreground font-bold">VS</div>
                <div className="flex flex-col items-center">
                  <span className="text-sm font-medium text-muted-foreground mb-1">Equipe B</span>
                  <span className="text-3xl font-black">{lastMatch.scoreTeamB}</span>
                </div>
              </div>
              {lastMatch.status === "FINISHED" ? (
                <Button className="w-full" variant="default" asChild>
                  <Link to={`/matches/${lastMatch.id}/vote`}>Voter maintenant</Link>
                </Button>
              ) : (
                <Button className="w-full" variant="outline" asChild>
                  <Link to={`/matches/${lastMatch.id}`}>Voir les resultats</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Top 5 - Forme du moment</CardTitle>
          <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
            <Link to="/players">Voir tout <ChevronRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topPlayers.map((stat, index) => (
              <div key={stat.user.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-6 text-center font-bold text-muted-foreground">{index + 1}</div>
                  <Avatar className="h-10 w-10 border">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {stat.user.nickname?.substring(0, 2).toUpperCase() || stat.user.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{stat.user.nickname || stat.user.name}</p>
                    <p className="text-xs text-muted-foreground">{stat.matchesPlayed} matchs</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-bold text-lg">{stat.averageRating.toFixed(1)}</p>
                  </div>
                  <div className="w-6 flex justify-center">
                    {stat.trend === "up" && <TrendingUp className="h-4 w-4 text-green-500" />}
                    {stat.trend === "down" && <TrendingDown className="h-4 w-4 text-red-500" />}
                    {stat.trend === "stable" && <Minus className="h-4 w-4 text-gray-500" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Button variant="ghost" className="w-full mt-4 sm:hidden" asChild>
            <Link to="/players">Voir tout le classement</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
