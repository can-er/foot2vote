import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Card, CardContent } from "@/src/components/ui/card"
import { Badge } from "@/src/components/ui/badge"
import { Button } from "@/src/components/ui/button"
import { Calendar, MapPin, Plus, Loader2 } from "lucide-react"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import type { Match } from "@/src/lib/types"
import { format, parseISO } from "date-fns"
import { fr } from "date-fns/locale"

export function MatchesPage() {
  const { activeGroupId } = useAuth()
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!activeGroupId) return
    setLoading(true)
    api.getMatches(activeGroupId)
      .then((res) => setMatches(res.matches))
      .finally(() => setLoading(false))
  }, [activeGroupId])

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
      default:
        return null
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
    <div className="space-y-6 relative pb-16">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Matchs</h1>
      </div>

      {matches.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            Aucun match pour le moment. Creez-en un !
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {matches.map((match) => (
            <Link key={match.id} to={`/matches/${match.id}`} className="block">
              <Card className="hover:border-primary/50 transition-colors">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        {getStatusBadge(match.status)}
                        <span className="text-sm font-medium capitalize">
                          {format(parseISO(match.date), "EEEE d MMMM yyyy", { locale: fr })}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(parseISO(match.date), "HH:mm")}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {match.location}
                        </span>
                      </div>
                    </div>

                    {(match.scoreTeamA !== undefined && match.scoreTeamB !== undefined) && (
                      <div className="flex items-center justify-center gap-4 bg-muted/50 rounded-lg p-3 sm:w-32">
                        <span className="text-xl font-bold">{match.scoreTeamA}</span>
                        <span className="text-sm text-muted-foreground">-</span>
                        <span className="text-xl font-bold">{match.scoreTeamB}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Button
        className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg md:bottom-8 md:right-8"
        size="icon"
        asChild
      >
        <Link to="/matches/new">
          <Plus className="h-6 w-6" />
        </Link>
      </Button>
    </div>
  )
}
