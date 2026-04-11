import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { Card, CardContent } from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { Slider } from "@/src/components/ui/slider"
import { Progress } from "@/src/components/ui/progress"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import type { MatchPlayer } from "@/src/lib/types"
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react"

export function VotePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [playersToRate, setPlayersToRate] = useState<MatchPlayer[]>([])
  const [ratings, setRatings] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id || !user) return
    setLoading(true)
    Promise.all([
      api.getMatch(id),
      api.getMyVotes(id),
    ]).then(([matchRes, voteRes]) => {
      const others = matchRes.match.players.filter((mp: MatchPlayer) => mp.userId !== user.id)
      setPlayersToRate(others)
      if (voteRes.hasVoted && voteRes.ratings) {
        const existing: Record<string, number> = {}
        for (const r of voteRes.ratings) {
          existing[r.ratedId] = r.score
        }
        setRatings(existing)
      }
    }).finally(() => setLoading(false))
  }, [id, user])

  const handleRate = (userId: string, value: number) => {
    setRatings(prev => ({ ...prev, [userId]: value }))
  }

  const handleSubmit = async () => {
    if (!id) return
    setSubmitting(true)
    try {
      const ratingsList = Object.entries(ratings).map(([ratedId, score]) => ({ ratedId, score }))
      await api.submitVotes(id, ratingsList)
      navigate(`/matches/${id}`)
    } catch {
      // error handled by api client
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

  const ratedCount = Object.keys(ratings).length
  const totalCount = playersToRate.length
  const progress = totalCount > 0 ? (ratedCount / totalCount) * 100 : 0
  const isComplete = ratedCount === totalCount && totalCount > 0

  return (
    <div className="space-y-6 pb-24">
      <div className="sticky top-16 z-30 -mx-4 px-4 py-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b md:top-0">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to={`/matches/${id}`}><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <h1 className="text-xl font-bold tracking-tight">Noter les joueurs</h1>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Progression</span>
            <span>{ratedCount} / {totalCount}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      <div className="space-y-4">
        {playersToRate.map((mp) => (
          <Card key={mp.id} className={ratings[mp.userId] ? "border-primary/50 bg-primary/5" : ""}>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-secondary text-secondary-foreground text-lg">
                      {mp.user.nickname?.substring(0, 2).toUpperCase() || mp.user.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-lg">{mp.user.nickname || mp.user.name}</p>
                    <p className="text-sm text-muted-foreground">Equipe {mp.team}</p>
                  </div>
                </div>
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-background border-2 border-primary text-xl font-bold text-primary">
                  {ratings[mp.userId] || "-"}
                </div>
              </div>

              <div className="px-2">
                <Slider
                  defaultValue={[5]}
                  max={10}
                  min={1}
                  step={0.5}
                  value={[ratings[mp.userId] || 5]}
                  onValueChange={(val) => handleRate(mp.userId, val[0])}
                  className="py-4"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>1 (Cata)</span>
                  <span>5 (Moyen)</span>
                  <span>10 (Parfait)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="fixed bottom-16 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t md:bottom-0 md:left-64">
        <div className="container max-w-5xl mx-auto">
          <Button
            className="w-full h-12 text-lg"
            disabled={!isComplete || submitting}
            onClick={handleSubmit}
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isComplete ? (
              <>
                <CheckCircle2 className="mr-2 h-5 w-5" />
                Valider mes votes
              </>
            ) : (
              "Notez tous les joueurs"
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
