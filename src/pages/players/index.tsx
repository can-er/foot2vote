import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Card, CardContent } from "@/src/components/ui/card"
import { Input } from "@/src/components/ui/input"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import type { PlayerStats } from "@/src/lib/types"
import { Search, TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react"

export function PlayersPage() {
  const { activeGroupId } = useAuth()
  const [players, setPlayers] = useState<PlayerStats[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!activeGroupId) return
    setLoading(true)
    api.getPlayers(activeGroupId)
      .then((res) => setPlayers(res.players))
      .finally(() => setLoading(false))
  }, [activeGroupId])

  const filteredPlayers = players.filter(stat =>
    stat.user.name.toLowerCase().includes(search.toLowerCase()) ||
    (stat.user.nickname && stat.user.nickname.toLowerCase().includes(search.toLowerCase()))
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Classement</h1>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Rechercher un joueur..."
            className="pl-8 bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            <div className="grid grid-cols-[3rem_1fr_4rem_4rem] sm:grid-cols-[4rem_1fr_6rem_6rem_4rem] items-center p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/50 rounded-t-xl">
              <div className="text-center">Pos</div>
              <div>Joueur</div>
              <div className="text-right">Moy.</div>
              <div className="text-right hidden sm:block">Forme</div>
              <div className="text-center">Tendance</div>
            </div>

            {filteredPlayers.map((stat, index) => (
              <Link key={stat.user.id} to={`/players/${stat.user.id}`} className="block hover:bg-accent/50 transition-colors">
                <div className="grid grid-cols-[3rem_1fr_4rem_4rem] sm:grid-cols-[4rem_1fr_6rem_6rem_4rem] items-center p-4">
                  <div className="text-center font-bold text-muted-foreground">
                    {index + 1}
                  </div>
                  <div className="flex items-center gap-3 overflow-hidden">
                    <Avatar className="h-10 w-10 border shrink-0">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {stat.user.nickname?.substring(0, 2).toUpperCase() || stat.user.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="truncate">
                      <p className="font-medium truncate">{stat.user.nickname || stat.user.name}</p>
                      <p className="text-xs text-muted-foreground">{stat.matchesPlayed} matchs</p>
                    </div>
                  </div>
                  <div className="text-right font-bold text-lg text-primary">
                    {stat.averageRating.toFixed(1)}
                  </div>
                  <div className="text-right font-medium hidden sm:block">
                    {stat.rollingAverage.toFixed(1)}
                  </div>
                  <div className="flex justify-center">
                    {stat.trend === "up" && <TrendingUp className="h-5 w-5 text-green-500" />}
                    {stat.trend === "down" && <TrendingDown className="h-5 w-5 text-red-500" />}
                    {stat.trend === "stable" && <Minus className="h-5 w-5 text-gray-500" />}
                  </div>
                </div>
              </Link>
            ))}

            {filteredPlayers.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                Aucun joueur trouve.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
