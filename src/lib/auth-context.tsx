import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { api } from "./api"
import type { User, Group } from "./types"

type AuthState = {
  user: User | null
  groups: (Group & { role: string })[]
  activeGroupId: string | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, inviteCode?: string) => Promise<void>
  googleLogin: (credential: string) => Promise<void>
  logout: () => void
  switchGroup: (groupId: string) => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [groups, setGroups] = useState<(Group & { role: string })[]>([])
  const [activeGroupId, setActiveGroupId] = useState<string | null>(
    localStorage.getItem("f2v_activeGroup")
  )
  const [isLoading, setIsLoading] = useState(true)

  const hydrate = useCallback(async () => {
    try {
      const { user, groups } = await api.getMe()
      setUser(user)
      setGroups(groups)
      if (!activeGroupId && groups.length > 0) {
        setActiveGroupId(groups[0].id)
        localStorage.setItem("f2v_activeGroup", groups[0].id)
      }
    } catch {
      setUser(null)
      setGroups([])
    } finally {
      setIsLoading(false)
    }
  }, [activeGroupId])

  useEffect(() => {
    if (api.getToken()) {
      hydrate()
    } else {
      setIsLoading(false)
    }
  }, [hydrate])

  const login = async (email: string, password: string) => {
    const res = await api.login({ email, password })
    api.setToken(res.token)
    await hydrate()
  }

  const register = async (name: string, email: string, password: string, inviteCode?: string) => {
    const res = await api.register({ name, email, password, inviteCode })
    api.setToken(res.token)
    await hydrate()
  }

  const googleLogin = async (credential: string) => {
    const res = await api.googleAuth(credential)
    api.setToken(res.token)
    await hydrate()
  }

  const logout = () => {
    api.setToken(null)
    setUser(null)
    setGroups([])
    setActiveGroupId(null)
    localStorage.removeItem("f2v_activeGroup")
  }

  const switchGroup = (groupId: string) => {
    setActiveGroupId(groupId)
    localStorage.setItem("f2v_activeGroup", groupId)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        groups,
        activeGroupId,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        googleLogin,
        logout,
        switchGroup,
        refreshUser: hydrate,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
