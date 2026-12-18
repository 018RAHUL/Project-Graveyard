import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined)
  useEffect(() => {
    if (!supabase) { setSession(null); return }
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])
  const value = useMemo(() => ({ session, loading: session === undefined, signOut: () => supabase?.auth.signOut(), signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }), accessToken: session?.access_token ?? null,signUp: (email, password, fullName) => supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } }), github: () => supabase.auth.signInWithOAuth({ provider: 'github', options: { scopes: 'read:user repo', redirectTo: `${window.location.origin}/github/import` } }) }), [session])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
