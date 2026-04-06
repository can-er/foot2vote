import { Outlet } from "react-router-dom"
import { BottomNav } from "@/src/components/bottom-nav"
import { Sidebar } from "@/src/components/sidebar"
import { Header } from "@/src/components/header"

export function AppLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 pb-20 md:pb-0">
          <div className="container mx-auto p-4 max-w-5xl">
            <Outlet />
          </div>
        </main>
        <BottomNav />
      </div>
    </div>
  )
}
