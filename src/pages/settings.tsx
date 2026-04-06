import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"
import { Input } from "@/src/components/ui/input"
import { Label } from "@/src/components/ui/label"
import { Switch } from "@/src/components/ui/switch"
import { Badge } from "@/src/components/ui/badge"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { mockGroup, mockUsers } from "@/src/lib/mock-data"
import { Copy, RefreshCw, Trash2, ShieldAlert } from "lucide-react"

export function SettingsPage() {
  const [groupName, setGroupName] = useState(mockGroup.name)
  const [autoEval, setAutoEval] = useState(mockGroup.settings.autoEval)

  const handleCopyCode = () => {
    navigator.clipboard.writeText(mockGroup.inviteCode)
    // Would show a toast here
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Paramètres du groupe</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Général</CardTitle>
          <CardDescription>Gérez les informations de base de votre groupe</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="groupName">Nom du groupe</Label>
            <Input 
              id="groupName" 
              value={groupName} 
              onChange={(e) => setGroupName(e.target.value)} 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="inviteCode">Code d'invitation</Label>
            <div className="flex gap-2">
              <Input id="inviteCode" value={mockGroup.inviteCode} readOnly className="font-mono bg-muted" />
              <Button variant="outline" size="icon" onClick={handleCopyCode}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Partagez ce code pour inviter de nouveaux joueurs.</p>
          </div>
        </CardContent>
        <CardFooter>
          <Button>Enregistrer les modifications</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Règles de notation</CardTitle>
          <CardDescription>Configurez comment les joueurs sont évalués</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Auto-évaluation</Label>
              <p className="text-sm text-muted-foreground">
                Autoriser les joueurs à se noter eux-mêmes.
              </p>
            </div>
            <Switch checked={autoEval} onCheckedChange={setAutoEval} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Membres ({mockUsers.length})</CardTitle>
          <CardDescription>Gérez les membres de votre groupe</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {mockUsers.map((user, index) => (
              <div key={user.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-secondary text-secondary-foreground">
                      {user.nickname?.substring(0, 2).toUpperCase() || user.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user.nickname || user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {index === 0 ? (
                    <Badge variant="default" className="bg-blue-500 hover:bg-blue-600">ADMIN</Badge>
                  ) : (
                    <Badge variant="outline">JOUEUR</Badge>
                  )}
                  {index !== 0 && (
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center gap-2">
            <ShieldAlert className="h-5 w-5" />
            Zone de danger
          </CardTitle>
          <CardDescription>Actions irréversibles pour ce groupe</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            La suppression du groupe effacera définitivement tous les matchs, les statistiques et les historiques de votes.
          </p>
          <Button variant="destructive">Supprimer le groupe</Button>
        </CardContent>
      </Card>
    </div>
  )
}
