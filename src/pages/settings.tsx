import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"
import { Input } from "@/src/components/ui/input"
import { Label } from "@/src/components/ui/label"
import { Switch } from "@/src/components/ui/switch"
import { Badge } from "@/src/components/ui/badge"
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar"
import { Modal } from "@/src/components/ui/modal"
import { api } from "@/src/lib/api"
import { useAuth } from "@/src/lib/auth-context"
import { Copy, RefreshCw, Trash2, ShieldAlert, Loader2, LogOut, UserPlus, Check, ShieldCheck, FlaskConical, Undo2 } from "lucide-react"

type GroupDetail = {
  id: string
  name: string
  slug: string
  inviteCode: string
  autoEval: boolean
  teamSize: number
  members: {
    id: string
    userId: string
    role: string
    user: { id: string; name: string; nickname?: string; email: string; avatarUrl?: string }
  }[]
}

const TEAM_SIZES = [4, 5, 6, 7, 8, 11]

export function SettingsPage() {
  const { activeGroupId, user, logout, refreshUser } = useAuth()
  const navigate = useNavigate()

  const [group, setGroup] = useState<GroupDetail | null>(null)
  const [groupName, setGroupName] = useState("")
  const [autoEval, setAutoEval] = useState(false)
  const [teamSize, setTeamSize] = useState(5)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [addMemberModal, setAddMemberModal] = useState(false)
  const [newName, setNewName] = useState("")
  const [newNickname, setNewNickname] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [addError, setAddError] = useState("")
  const [addingMember, setAddingMember] = useState(false)
  const [credentialsShown, setCredentialsShown] = useState<{ email: string; password: string } | null>(null)
  const [credentialsCopied, setCredentialsCopied] = useState(false)

  const [resetModal, setResetModal] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetResult, setResetResult] = useState<string | null>(null)

  const isDemoAdmin = user?.email === "yassine@example.com"

  const loadGroup = async () => {
    if (!activeGroupId) return
    setLoading(true)
    try {
      const res = await api.getGroup(activeGroupId)
      setGroup(res.group as GroupDetail)
      setGroupName(res.group.name)
      setAutoEval(res.group.autoEval)
      setTeamSize((res.group as GroupDetail).teamSize || 5)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGroup()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGroupId])

  const handleSave = async () => {
    if (!activeGroupId) return
    setSaving(true)
    try {
      await api.updateGroup(activeGroupId, { name: groupName, autoEval, teamSize })
      await refreshUser()
    } finally {
      setSaving(false)
    }
  }

  const handleCopyCode = () => {
    if (group) navigator.clipboard.writeText(group.inviteCode)
  }

  const handleRegenerateCode = async () => {
    if (!activeGroupId) return
    const res = await api.regenerateCode(activeGroupId)
    setGroup((prev) => (prev ? { ...prev, inviteCode: res.inviteCode } : prev))
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!activeGroupId) return
    await api.removeMember(activeGroupId, memberId)
    setGroup((prev) => (prev ? { ...prev, members: prev.members.filter((m) => m.id !== memberId) } : prev))
  }

  const handleDeleteGroup = async () => {
    if (!activeGroupId) return
    await api.deleteGroup(activeGroupId)
    await refreshUser()
    navigate("/dashboard")
  }

  const handleResetDb = async () => {
    setResetting(true)
    setResetResult(null)
    try {
      const res = await api.resetDemoDatabase()
      setResetResult(`OK — ${res.users} joueurs, ${res.matches} matchs recrees.`)
      // Force a full reload so every page (dashboard, matches, etc.) refetches
      setTimeout(() => {
        window.location.href = "/dashboard"
      }, 1200)
    } catch (err: any) {
      setResetResult(`Erreur : ${err.message}`)
    } finally {
      setResetting(false)
      setResetModal(false)
    }
  }

  const handleAddMember = async () => {
    if (!activeGroupId) return
    setAddError("")
    setAddingMember(true)
    try {
      const res = await api.createMember(activeGroupId, {
        name: newName.trim(),
        nickname: newNickname.trim() || undefined,
        email: newEmail.trim(),
      })
      if (res.tempPassword) {
        setCredentialsShown({ email: newEmail.trim(), password: res.tempPassword })
      } else {
        // Existing user was linked to the group
        setAddMemberModal(false)
      }
      setNewName("")
      setNewNickname("")
      setNewEmail("")
      await loadGroup()
    } catch (err: any) {
      setAddError(err.message)
    } finally {
      setAddingMember(false)
    }
  }

  const handleCopyCredentials = () => {
    if (!credentialsShown) return
    navigator.clipboard.writeText(`Email: ${credentialsShown.email}\nMot de passe: ${credentialsShown.password}`)
    setCredentialsCopied(true)
    setTimeout(() => setCredentialsCopied(false), 2000)
  }

  const handleCloseCredentials = () => {
    setCredentialsShown(null)
    setAddMemberModal(false)
    setCredentialsCopied(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const isAdmin = group?.members.some((m) => m.userId === user?.id && m.role === "ADMIN")

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Parametres du groupe</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>Gerez les informations de base de votre groupe</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="groupName">Nom du groupe</Label>
            <Input
              id="groupName"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              disabled={!isAdmin}
            />
          </div>

          <div className="space-y-2">
            <Label>Format des matchs</Label>
            <div className="flex flex-wrap gap-2">
              {TEAM_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => setTeamSize(s)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
                    teamSize === s
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border hover:border-primary/50"
                  } ${!isAdmin ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {s}v{s}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {teamSize * 2} joueurs titulaires attendus par match.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="inviteCode">Code d'invitation</Label>
            <div className="flex gap-2">
              <Input id="inviteCode" value={group?.inviteCode || ""} readOnly className="font-mono bg-muted" />
              <Button variant="outline" size="icon" onClick={handleCopyCode}>
                <Copy className="h-4 w-4" />
              </Button>
              {isAdmin && (
                <Button variant="outline" size="icon" onClick={handleRegenerateCode}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">Partagez ce code pour inviter de nouveaux joueurs.</p>
          </div>
        </CardContent>
        {isAdmin && (
          <CardFooter>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Enregistrer les modifications
            </Button>
          </CardFooter>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Regles de notation</CardTitle>
          <CardDescription>Configurez comment les joueurs sont evalues</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Auto-evaluation</Label>
              <p className="text-sm text-muted-foreground">
                Autoriser les joueurs a se noter eux-memes.
              </p>
            </div>
            <Switch checked={autoEval} onCheckedChange={setAutoEval} disabled={!isAdmin} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle>Membres ({group?.members.length || 0})</CardTitle>
            <CardDescription>Gerez les membres de votre groupe</CardDescription>
          </div>
          {isAdmin && (
            <Button size="sm" onClick={() => setAddMemberModal(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Ajouter
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {group?.members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-secondary text-secondary-foreground">
                      {member.user.nickname?.substring(0, 2).toUpperCase() || member.user.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{member.user.nickname || member.user.name}</p>
                    <p className="text-xs text-muted-foreground">{member.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {member.role === "ADMIN" ? (
                    <Badge variant="default" className="bg-blue-500 hover:bg-blue-600">ADMIN</Badge>
                  ) : (
                    <Badge variant="outline">JOUEUR</Badge>
                  )}
                  {isAdmin && member.userId !== user?.id && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleRemoveMember(member.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            Securite
          </CardTitle>
          <CardDescription>Gerer votre mot de passe et votre session</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" className="w-full" asChild>
            <Link to="/auth/change-password">Changer mon mot de passe</Link>
          </Button>
          <Button variant="outline" className="w-full" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Se deconnecter
          </Button>
        </CardContent>
      </Card>

      {isDemoAdmin && (
        <Card className="border-orange-500/50">
          <CardHeader>
            <CardTitle className="text-orange-500 flex items-center gap-2">
              <FlaskConical className="h-5 w-5" />
              Zone de test
            </CardTitle>
            <CardDescription>
              Reservee au compte de demo. Remet la base dans son etat initial
              (12 joueurs, 4 matchs, credentials par defaut).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Utile si plusieurs testeurs ont modifie les matchs/votes et qu'on
              veut repartir d'un etat propre pour une nouvelle demo.
            </p>
            {resetResult && (
              <div
                className={`text-sm p-3 rounded-lg ${
                  resetResult.startsWith("OK")
                    ? "bg-green-500/10 text-green-500"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {resetResult}
              </div>
            )}
            <Button
              variant="outline"
              className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
              onClick={() => setResetModal(true)}
              disabled={resetting}
            >
              <Undo2 className="mr-2 h-4 w-4" />
              Reset de la base de demo
            </Button>
          </CardContent>
        </Card>
      )}

      {isAdmin && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" />
              Zone de danger
            </CardTitle>
            <CardDescription>Actions irreversibles pour ce groupe</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              La suppression du groupe effacera definitivement tous les matchs, les statistiques et les historiques de votes.
            </p>
            <Button variant="destructive" onClick={handleDeleteGroup}>
              Supprimer le groupe
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add member modal */}
      <Modal
        open={addMemberModal && !credentialsShown}
        onClose={() => setAddMemberModal(false)}
        title="Ajouter un joueur"
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Cree un compte pour un joueur qui n'a pas envie de s'inscrire lui-meme. Un mot de passe temporaire sera
            affiche une seule fois a l'ecran — transmets-le au joueur, il devra le changer a sa premiere connexion.
          </p>
          {addError && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg">{addError}</div>
          )}
          <div className="space-y-2">
            <Label htmlFor="newName">Nom complet</Label>
            <Input id="newName" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Yassine" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newNickname">Surnom (optionnel)</Label>
            <Input id="newNickname" value={newNickname} onChange={(e) => setNewNickname(e.target.value)} placeholder="Yass" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newEmail">Email</Label>
            <Input
              id="newEmail"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="yassine@example.com"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setAddMemberModal(false)}>
              Annuler
            </Button>
            <Button onClick={handleAddMember} disabled={addingMember || !newName.trim() || !newEmail.trim()}>
              {addingMember ? <Loader2 className="h-4 w-4 animate-spin" /> : "Creer le compte"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Credentials reveal modal */}
      <Modal
        open={!!credentialsShown}
        onClose={handleCloseCredentials}
        title="Compte cree !"
      >
        {credentialsShown && (
          <div className="space-y-4">
            <div className="bg-orange-500/10 border border-orange-500/40 text-orange-500 text-sm p-3 rounded-lg">
              <strong>Important :</strong> ce mot de passe ne sera <strong>plus jamais affiche</strong>. Copie-le
              maintenant et transmets-le au joueur. Il devra le changer a sa premiere connexion.
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase text-muted-foreground">Email</Label>
              <div className="font-mono text-sm bg-muted p-2 rounded">{credentialsShown.email}</div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase text-muted-foreground">Mot de passe temporaire</Label>
              <div className="font-mono text-sm bg-muted p-2 rounded break-all">{credentialsShown.password}</div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={handleCopyCredentials}>
                {credentialsCopied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Copie
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copier les credentials
                  </>
                )}
              </Button>
              <Button onClick={handleCloseCredentials}>J'ai note, fermer</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reset DB confirmation modal */}
      <Modal open={resetModal} onClose={() => setResetModal(false)} title="Reset de la base de demo ?">
        <div className="space-y-4">
          <div className="bg-orange-500/10 border border-orange-500/40 text-orange-500 text-sm p-3 rounded-lg">
            <strong>Attention :</strong> tous les matchs, votes et joueurs crees
            pendant les tests seront <strong>supprimes</strong> et remplaces par
            l'etat initial (12 joueurs, 4 matchs, password123 pour tout le monde).
          </div>
          <p className="text-sm text-muted-foreground">
            Cette action est pensee pour repartir propre entre deux sessions de
            demo. Les comptes ne sont <em>pas</em> deconnectes, mais tout le contenu sera reinitialise.
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setResetModal(false)} disabled={resetting}>
              Annuler
            </Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600 text-white"
              onClick={handleResetDb}
              disabled={resetting}
            >
              {resetting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Undo2 className="mr-2 h-4 w-4" />}
              Confirmer le reset
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
