import { useCallback, useEffect, useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import DesignGrid from '../components/DesignGrid'
import { useAuth } from '../auth'
import { useI18n } from '../i18n'
import { backend } from '../lib/backend'

async function loadUsers() {
  const results = await Promise.all([
    backend.from('members').select('user_id,email,name,created_at').order('created_at', { ascending: false }),
    backend.from('profiles').select('owner_id,full_name,phone,home_type,street,unit,city,state,zip'),
    backend.from('admins').select('user_id'),
    // Only the owner of each one here: images are loaded when asked for.
    backend.from('designs').select('owner_id'),
  ])
  if (results.some((r) => r.error)) throw new Error('load failed')
  const [members, profiles, admins, designs] = results.map((r) => r.data)
  const byId = new Map(profiles.map((p) => [p.owner_id, p]))
  const adminIds = new Set(admins.map((a) => a.user_id))
  return members.map((m) => ({
    ...m,
    profile: byId.get(m.user_id),
    isAdmin: adminIds.has(m.user_id),
    designCount: designs.filter((d) => d.owner_id === m.user_id).length,
  }))
}

function UserDesigns({ userId, count }) {
  const { t } = useI18n()
  const a = t.admin
  const [open, setOpen] = useState(false)
  const [designs, setDesigns] = useState(null)
  const [failed, setFailed] = useState(false)

  async function toggle() {
    setOpen((v) => !v)
    if (designs) return
    setFailed(false)
    const { data, error } = await backend.from('designs').select('id,image,created_at').eq('owner_id', userId).order('created_at', { ascending: false }).limit(20)
    if (error) setFailed(true)
    else setDesigns(data)
  }

  if (!count) return <p className="mt-2 text-[12px] text-ink/45">{a.noDesigns}</p>
  return (
    <div className="mt-3">
      <button type="button" onClick={toggle} aria-expanded={open} className="rounded-full border border-blush/50 px-4 py-2 text-[12px] font-medium">
        {open ? a.hideDesigns : a.showDesigns} ({count})
      </button>
      {open && failed && <p role="alert" className="mt-2 text-red-600">{t.designs.error}</p>}
      {open && !failed && !designs && <p className="mt-2 text-ink/55">{a.loading}</p>}
      {open && designs && <DesignGrid designs={designs} />}
    </div>
  )
}

function Users({ me, isOwner }) {
  const { t, lang } = useI18n()
  const a = t.admin
  const [users, setUsers] = useState(null)
  const [failed, setFailed] = useState(false)
  const [actionFailed, setActionFailed] = useState(false)
  const [busy, setBusy] = useState(null)

  const refresh = useCallback(() => {
    setFailed(false)
    return loadUsers().then(setUsers).catch(() => setFailed(true))
  }, [])
  useEffect(() => { refresh() }, [refresh])

  async function remove(user) {
    if (!window.confirm(a.confirmDelete.replace('{email}', user.email))) return
    setBusy(user.user_id)
    setActionFailed(false)
    try {
      const { data } = await backend.auth.token()
      const res = await fetch('/api/delete-user', {
        method: 'POST',
        headers: { authorization: `Bearer ${data.token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ userId: user.user_id }),
      })
      if (!res.ok) setActionFailed(true)
    } catch {
      setActionFailed(true)
    }
    await refresh()
    setBusy(null)
  }

  async function toggle(user) {
    const question = user.isAdmin ? a.confirmRemove : a.confirmMake
    if (!window.confirm(question.replace('{email}', user.email))) return
    setBusy(user.user_id)
    setActionFailed(false)
    const table = backend.from('admins')
    const { error } = user.isAdmin
      ? await table.delete().eq('user_id', user.user_id)
      : await table.insert({ user_id: user.user_id })
    if (error) setActionFailed(true)
    await refresh()
    setBusy(null)
  }

  if (failed) {
    return (
      <div className="mt-6 text-sm">
        <p role="alert">{a.error}</p>
        <button type="button" onClick={refresh} className="mt-3 rounded-full bg-blush px-5 py-2.5 text-white">{a.retry}</button>
      </div>
    )
  }
  if (!users) return <p className="mt-6 text-sm text-ink/55">{a.loading}</p>

  return (
    <>
      <p className="mt-6 text-sm font-medium">{a.users}: {users.length}</p>
      {actionFailed && <p role="alert" className="mt-2 text-sm text-red-600">{a.actionError}</p>}
      <ul className="mt-3 space-y-3">
        {users.map((user) => {
          const p = user.profile
          const owner = isOwner && user.user_id === me
          const badge = owner ? a.owner : user.isAdmin ? a.admin : null
          return (
            <li key={user.user_id} className="rounded-2xl border border-black/10 bg-white p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    {p?.full_name || user.name || user.email}
                    {badge && <span className="ml-2 rounded-full bg-blush/15 px-2 py-0.5 text-[11px] text-taupe">{badge}</span>}
                  </p>
                  <p className="break-all text-ink/60">{user.email}</p>
                  <p className="text-[12px] text-ink/45">{a.since} {new Date(user.created_at).toLocaleDateString(lang)}</p>
                </div>
                {isOwner && !owner && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy !== null} onClick={() => toggle(user)} className="rounded-full border border-black/10 px-4 py-2 text-[12px] transition hover:border-blush disabled:opacity-50">
                      {user.isAdmin ? a.removeAdmin : a.makeAdmin}
                    </button>
                    <button type="button" disabled={busy !== null} onClick={() => remove(user)} className="rounded-full border border-red-300 px-4 py-2 text-[12px] text-red-600 transition hover:bg-red-50 disabled:opacity-50">
                      {a.deleteUser}
                    </button>
                  </div>
                )}
              </div>
              {p ? (
                <p className="mt-2 break-words text-ink/70">
                  {p.phone} · {p.street}{p.unit ? `, ${p.unit}` : ''}, {p.city}, {p.state} {p.zip}
                </p>
              ) : <p className="mt-2 text-ink/45">{a.noProfile}</p>}
              <UserDesigns userId={user.user_id} count={user.designCount} />
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default function Admin() {
  const { enabled, loading, user, role, signInWithGoogle } = useAuth()
  const { t } = useI18n()
  const a = t.admin
  const allowed = role === 'owner' || role === 'admin'
  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-4xl">{a.title}</h1>
        {enabled && (loading || (user && !role)) && <p className="mt-6 text-sm text-ink/55">{a.loading}</p>}
        {enabled && !loading && !user && (
          <button type="button" onClick={signInWithGoogle} className="mt-6 rounded-full bg-blush px-7 py-3 text-sm text-white">{t.header.account.signInAria}</button>
        )}
        {(!enabled || (role && !allowed)) && <p className="mt-6 text-sm">{a.denied}</p>}
        {user && allowed && <Users me={user.id} isOwner={role === 'owner'} />}
      </main>
      <Footer />
    </>
  )
}
