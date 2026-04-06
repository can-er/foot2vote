import { useParams, Link } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card"
import { Badge } from "@/src/components/ui/badge"
import { Button } from "@/src/components/ui/button"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { mockMatches, mockMatchPlayers, mockPlayerStats } from "@/src/lib/mock-data"
import { format, parseISO } from "date-fns"
import { fr } from "date-fns/locale"
import { Calendar, MapPin, ArrowLeft } from "lucide-react"

export function MatchDetailPage() {
  const { id } = useParams()
  const match = mockMatches.find(m => m.id === id) || mockMatches[1] // Fallback for mock
  
  const teamA = mockMatchPlayers.filter(mp => mp.team === "A")
  const teamB = mockMatchPlayers.filter(mp => mp.team === "B")

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PLANNED": return <Badge variant="outline" className="border-blue-500 text-blue-500">Prévu</Badge>
      case "IN_PROGRESS": return <Badge variant="outline" className="border-yellow-500 text-yellow-500 animate-pulse">En cours</Badge>
      case "FINISHED": return <Badge variant="destructive">Votes en cours</Badge>
      case "VOTING_CLOSED": return <Badge variant="secondary">Terminé</Badge>
      default: return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/matches"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Détails du match</h1>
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
                <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {format(parseISO(match.date), "HH:mm")}</span>
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {match.location}</span>
              </div>
            </div>

            {(match.scoreTeamA !== undefined && match.scoreTeamB !== undefined) && (
              <div className="flex items-center justify-center gap-8 py-4 w-full max-w-sm">
                <div className="flex flex-col items-center">
                  <span className="text-sm font-medium text-muted-foreground mb-2">Équipe A</span>
                  <span className="text-5xl font-black">{match.scoreTeamA}</span>
                </div>
                <div className="text-2xl font-bold text-muted-foreground">-</div>
                <div className="flex flex-col items-center">
                  <span className="text-sm font-medium text-muted-foreground mb-2">Équipe B</span>
                  <span className="text-5xl font-black">{match.scoreTeamB}</span>
                </div>
              </div>
            )}

            {match.status === "FINISHED" && (
              <Button size="lg" className="w-full max-w-sm mt-4" asChild>
                <Link to={`/matches/${match.id}/vote`}>Voter pour les joueurs</Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="bg-primary/5 rounded-t-xl border-b">
            <CardTitle className="text-center">Équipe A</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {teamA.map((mp) => {
                const stats = mockPlayerStats.find(s => s.user.id === mp.userId)
                return (
                  <div key={mp.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {mp.user.nickname?.substring(0, 2).toUpperCase() || mp.user.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{mp.user.nickname || mp.user.name}</span>
                    </div>
                    {match.status === "VOTING_CLOSED" && stats && (
                      <Badge variant="secondary" className="text-sm px-2 py-1">
                        {stats.averageRating.toFixed(1)}
                      </Badge>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-secondary/20 rounded-t-xl border-b">
            <CardTitle className="text-center">Équipe B</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {teamB.map((mp) => {
                const stats = mockPlayerStats.find(s => s.user.id === mp.userId)
                return (
                  <div key={mp.id} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-secondary text-secondary-foreground">
                          {mp.user.nickname?.substring(0, 2).toUpperCase() || mp.user.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{mp.user.nickname || mp.user.name}</span>
                    </div>
                    {match.status === "VOTING_CLOSED" && stats && (
                      <Badge variant="secondary" className="text-sm px-2 py-1">
                        {stats.averageRating.toFixed(1)}
                      </Badge>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
