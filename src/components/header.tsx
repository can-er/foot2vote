import { Settings } from "lucide-react"
import { Link } from "react-router-dom"
import { useAuth } from "@/src/lib/auth-context"

export function Header() {
  const { groups, activeGroupId } = useAuth()
  const activeGroup = groups.find((g) => g.id === activeGroupId)

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-md md:hidden">
      <div className="flex items-center space-x-2">
        <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
          {activeGroup?.name.charAt(0) || "F"}
        </div>
        <span className="font-semibold">{activeGroup?.name || "Foot2Vote"}</span>
      </div>
      <Link to="/settings" className="p-2 text-muted-foreground hover:text-foreground">
        <Settings className="h-5 w-5" />
      </Link>
    </header>
  )
}
