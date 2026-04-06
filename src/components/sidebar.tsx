import { NavLink } from "react-router-dom"
import { Home, Calendar, Users, UserCircle, Settings } from "lucide-react"
import { cn } from "@/src/lib/utils"
import { mockGroup } from "@/src/lib/mock-data"

export function Sidebar() {
  const navItems = [
    { to: "/dashboard", icon: Home, label: "Accueil" },
    { to: "/matches", icon: Calendar, label: "Matchs" },
    { to: "/players", icon: Users, label: "Joueurs" },
    { to: "/balance", icon: Users, label: "Equilibrage" },
    { to: "/players/u1", icon: UserCircle, label: "Mon Profil" },
    { to: "/settings", icon: Settings, label: "Paramètres" },
  ]

  return (
    <div className="hidden w-64 flex-col border-r bg-card md:flex h-screen sticky top-0">
      <div className="flex h-16 items-center px-6 border-b">
        <h1 className="text-xl font-bold text-primary">Foot2Vote</h1>
      </div>
      <div className="p-4">
        <div className="mb-4 px-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Groupe Actif</p>
          <p className="font-medium truncate">{mockGroup.name}</p>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center space-x-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                  isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                )
              }
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
