import { Link } from 'react-router-dom'
import { FcGoogle } from 'react-icons/fc'
import { useAuth } from '../auth'
import { useI18n } from '../i18n'

// Renders nothing when the site is built without a backend.
// 'compact' is the short sign-in button for the phone header; it hides once signed in.
export default function AccountButton({ className = '', compact = false }) {
  const { enabled, loading, user, role, error, signInWithGoogle, signOut } = useAuth()
  const { t } = useI18n()
  const a = t.header.account
  if (!enabled || loading || (compact && user)) return null

  const button = 'shrink-0 rounded-full border border-black/10 bg-white px-3.5 py-2 text-[11px] font-medium text-ink/70 transition hover:border-blush/50 hover:text-ink'
  const firstName = user?.name?.split(' ')[0]

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {error && <span role="alert" className="text-[11px] text-taupe">{a.error}</span>}
      {user ? (
        <>
          <Link to="/profile" title={a.profile} className="flex items-center gap-2 transition hover:text-blush">
            {user.image && <img src={user.image} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full" />}
            <span className="max-w-[110px] truncate text-[12px] font-medium underline underline-offset-4">{firstName || user.email}</span>
          </Link>
          {(role === 'owner' || role === 'admin') && (
            <Link to="/admin" className="text-[12px] font-medium text-blush transition hover:text-blushDark">{a.admin}</Link>
          )}
          <button type="button" onClick={signOut} className={button}>{a.signOut}</button>
        </>
      ) : (
        <button type="button" onClick={signInWithGoogle} aria-label={a.signInAria} className="flex shrink-0 items-center gap-2 rounded-full border-2 border-[#4285F4]/60 bg-white px-3.5 py-2 text-[12px] font-semibold text-ink shadow-md transition hover:-translate-y-0.5 hover:border-[#4285F4] hover:shadow-lg">
          <FcGoogle aria-hidden="true" className="h-5 w-5" />
          {compact ? <span className="max-[359px]:hidden">{a.signInShort}</span> : a.signIn}
        </button>
      )}
    </div>
  )
}
