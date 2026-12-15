import { createContext, useContext, useMemo, useState } from 'react'
import { useSessionStore } from '@aws-amplifygen3/auth-js/react'
import { backend } from './lib/backend'

const AuthContext = createContext({ enabled: false, loading: false, user: null, error: false })

// 'backend' is fixed when the site is built, so the same hook runs on every render.
const useSession = backend
  ? () => useSessionStore(backend.auth.$store, backend.auth.refetch)
  : () => ({ data: null, isPending: false })

export function AuthProvider({ children }) {
  const { data, isPending } = useSession()
  const [error, setError] = useState(false)
  const user = data?.user ?? null
  const loading = isPending

  const value = useMemo(() => ({
    enabled: Boolean(backend),
    loading,
    user,
    error,
    async signInWithGoogle() {
      setError(false)
      try {
        const { data, error: failed } = await backend.auth.signIn.social({
          provider: 'google',
          // Come back to the same page the person was on.
          callbackURL: `${window.location.origin}${window.location.pathname}`,
        })
        if (failed || !data?.url) setError(true)
        else window.location.assign(data.url)
      } catch {
        setError(true)
      }
    },
    async signOut() {
      setError(false)
      try {
        const { error: failed } = await backend.auth.signOut()
        if (failed) setError(true)
      } catch {
        setError(true)
      }
    },
  }), [loading, user, error])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
