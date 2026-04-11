import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import type { PlayerStats } from "@/src/lib/types"
import { ArrowLeft, TrendingUp, TrendingDown, Minus, Activity, Trophy, Target, Calendar, Loader2 } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export function PlayerDetailPage() {
  const { id } = useParams()
  const { activeGroupId } = useAuth()
  const [stat, setStat] = useState<PlayerStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id || !activeGroupId) return
    setLoading(true)
    api.getPlayer(activeGroupId, id)
      .then((res) => setStat(res.player))
      .finally(() => setLoading(false))
  }, [id, activeGroupId])

  if (loading || !stat) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const bestRating = stat.ratingHistory.length > 0
    ? Math.max(...stat.ratingHistory.map((r) => r.average))
    : stat.averageRating

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/players"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Profil Joueur</h1>
      </div>

      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary/40 to-primary/10"></div>
        <CardContent className="relative pt-0 px-6 pb-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-end -mt-12 mb-6">
            <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
              <AvatarFallback className="bg-primary/20 text-primary text-3xl font-bold">
                {stat.user.nickname?.substring(0, 2).toUpperCase() || stat.user.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">{stat.user.name}</h2>
              {stat.user.nickname && <p className="text-muted-foreground">"{stat.user.nickname}"</p>}
            </div>
            <div className="flex items-center gap-2 bg-card border rounded-lg px-4 py-2 shadow-sm">
              <div className="text-sm font-medium text-muted-foreground">Tendance</div>
              {stat.trend === "up" && <TrendingUp className="h-5 w-5 text-green-500" />}
              {stat.trend === "down" && <TrendingDown className="h-5 w-5 text-red-500" />}
              {stat.trend === "stable" && <Minus className="h-5 w-5 text-gray-500" />}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-muted/50 p-4 rounded-xl flex flex-col items-center justify-center text-center">
              <Trophy className="h-5 w-5 text-primary mb-2" />
              <div className="text-2xl font-bold text-primary">{stat.averageRating.toFixed(1)}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Moyenne</div>
            </div>
            <div className="bg-muted/50 p-4 rounded-xl flex flex-col items-center justify-center text-center">
              <Activity className="h-5 w-5 text-blue-500 mb-2" />
              <div className="text-2xl font-bold">{stat.rollingAverage.toFixed(1)}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Forme (5m)</div>
            </div>
            <div className="bg-muted/50 p-4 rounded-xl flex flex-col items-center justify-center text-center">
              <Calendar className="h-5 w-5 text-orange-500 mb-2" />
              <div className="text-2xl font-bold">{stat.matchesPlayed}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Matchs</div>
            </div>
            <div className="bg-muted/50 p-4 rounded-xl flex flex-col items-center justify-center text-center">
              <Target className="h-5 w-5 text-purple-500 mb-2" />
              <div className="text-2xl font-bold">{bestRating.toFixed(1)}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Record</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {stat.ratingHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Evolution de la note</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stat.ratingHistory} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis
                    dataKey="matchDate"
                    stroke="#94a3b8"
                    fontSize={12}
                    tickFormatter={(val) => val.substring(5)}
                  />
                  <YAxis
                    domain={[1, 10]}
                    stroke="#94a3b8"
                    fontSize={12}
                    tickCount={10}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", borderRadius: "8px" }}
                    itemStyle={{ color: "#22c55e" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="average"
                    stroke="#22c55e"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#22c55e", strokeWidth: 2, stroke: "#0f172a" }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
