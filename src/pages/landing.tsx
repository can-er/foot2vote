import { Link } from "react-router-dom"
import { Button } from "@/src/components/ui/button"
import { Trophy, BarChart3, Users } from "lucide-react"

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
            <Trophy className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-tight">Foot2Vote</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/auth/login" className="text-sm font-medium hover:text-primary transition-colors">
            Connexion
          </Link>
          <Button asChild size="sm">
            <Link to="/auth/register">S'inscrire</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 text-center md:py-32">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Le futsal, <span className="text-primary">sans les débats.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Notez vos coéquipiers, suivez vos statistiques et laissez l'algorithme équilibrer vos prochaines équipes.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild className="w-full sm:w-auto">
              <Link to="/auth/register">Créer mon groupe</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
              <Link to="/auth/login">Rejoindre un groupe</Link>
            </Button>
          </div>
        </section>

        <section className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border">
              <div className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
                <Trophy className="h-8 w-8" />
              </div>
              <h3 className="mb-2 text-xl font-bold">Notation Anonyme</h3>
              <p className="text-muted-foreground">
                Évaluez la performance de chaque joueur après le match. Les votes sont anonymes et objectifs.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border">
              <div className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
                <BarChart3 className="h-8 w-8" />
              </div>
              <h3 className="mb-2 text-xl font-bold">Statistiques Détaillées</h3>
              <p className="text-muted-foreground">
                Suivez l'évolution de votre moyenne, votre forme du moment et comparez-vous aux autres.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border">
              <div className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="mb-2 text-xl font-bold">Équipes Équilibrées</h3>
              <p className="text-muted-foreground">
                Fini les matchs déséquilibrés. Notre algorithme crée les meilleures équipes basées sur les notes.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>© 2026 Foot2Vote. Tous droits réservés.</p>
      </footer>
    </div>
  )
}
