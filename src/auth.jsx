import { createContext, useContext, useEffect, useMemo, useState } from 'react'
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
  // Only decides what the page shows. The database checks the permission on every request.
  const [access, setAccess] = useState({ id: null, role: null })
  const role = user && access.id === user.id ? access.role : null

  useEffect(() => {
    if (!backend || !user?.id) return undefined
    let alive = true
    async function register() {
      // Add the person to the user list the first time only.
      const { data: known, error: lookup } = await backend.from('members').select('user_id').eq('user_id', user.id).maybeSingle()
      if (!known && !lookup) await backend.from('members').insert({ name: (user.name ?? '').slice(0, 100) })
      const { data: found, error: failed } = await backend.rpc('my_role')
      if (alive) setAccess({ id: user.id, role: failed ? 'user' : found })
    }
    register().catch(() => alive && setAccess({ id: user.id, role: 'user' }))
    return () => { alive = false }
  }, [user?.id])

  const value = useMemo(() => ({
    enabled: Boolean(backend),
    loading,
    user,
    role,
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
  }), [loading, user, role, error])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
