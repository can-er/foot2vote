import { NavLink } from "react-router-dom"
import { Home, Calendar, Users, UserCircle } from "lucide-react"
import { cn } from "@/src/lib/utils"
import { useAuth } from "@/src/lib/auth-context"

export function BottomNav() {
  const { user } = useAuth()

  const navItems = [
    { to: "/dashboard", icon: Home, label: "Accueil" },
    { to: "/matches", icon: Calendar, label: "Matchs" },
    { to: "/players", icon: Users, label: "Joueurs" },
    { to: `/players/${user?.id}`, icon: UserCircle, label: "Profil" },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t bg-background/80 backdrop-blur-md md:hidden">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center justify-center w-full h-full space-y-1 text-muted-foreground transition-colors hover:text-foreground",
              isActive && "text-primary"
            )
          }
        >
          <item.icon className="h-5 w-5" />
          <span className="text-[10px] font-medium">{item.label}</span>
        </NavLink>
      ))}
    </div>
  )
}
