import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import DesignGrid from '../components/DesignGrid'
import SavedDialog from '../components/SavedDialog'
import { useAuth } from '../auth'
import { useI18n } from '../i18n'
import { backend } from '../lib/backend'
import { saveDesign, takePending } from '../lib/designs'

function List({ user }) {
  const { t } = useI18n()
  const d = t.designs
  const [designs, setDesigns] = useState(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    const { data, error } = await backend
      .from('designs')
      .select('id,image,created_at')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
    if (error) setFailed(true)
    else setDesigns(data)
  }, [user.id])
  useEffect(() => { load() }, [load])

  // A capture made before signing in is saved on arrival.
  const [savedImage, setSavedImage] = useState(null)
  const closeSaved = useCallback(() => setSavedImage(null), [])
  const [arrived, setArrived] = useState({ state: '', image: null })
  const store = useCallback(async (image) => {
    setArrived({ state: 'saving', image })
    const ok = await saveDesign(image).catch(() => false)
    setArrived({ state: ok ? 'saved' : 'error', image })
    if (ok) { setSavedImage(image); load() }
  }, [load])
  useEffect(() => {
    const image = takePending()
    if (image) store(image)
  }, [store])

  const notice = arrived.state && (
    <div role="status" className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[13px] shadow-soft">
      {d[arrived.state === 'error' ? 'saveError' : arrived.state]}
      {arrived.state === 'error' && <button type="button" onClick={() => store(arrived.image)} className="rounded-full bg-blush px-4 py-1.5 text-white">{d.retry}</button>}
    </div>
  )

  if (failed) {
    return (
      <div className="mt-6 text-sm">
        <p role="alert">{d.error}</p>
        <button type="button" onClick={load} className="mt-3 rounded-full bg-blush px-5 py-2.5 text-white">{d.retry}</button>
      </div>
    )
  }
  if (!designs) return <p className="mt-6 text-sm text-ink/55">{d.loading}</p>
  return (
    <>
      {notice}
      <SavedDialog image={savedImage} onClose={closeSaved} />
      {designs.length ? <DesignGrid designs={designs} share /> : !arrived.state && (
        <p className="mt-6 text-sm">
          {d.empty} <Link to="/custom-design" className="text-blush underline underline-offset-4">{d.create}</Link>
        </p>
      )}
    </>
  )
}

export default function MyDesigns() {
  const { enabled, loading, user, signInWithGoogle } = useAuth()
  const { t } = useI18n()
  const d = t.designs
  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-4xl">{d.title}</h1>
        <p className="mt-2 text-sm text-ink/60">{d.intro}</p>
        {!enabled && <p className="mt-6 text-sm">{d.unavailable}</p>}
        {enabled && loading && <p className="mt-6 text-sm text-ink/55">{d.loading}</p>}
        {enabled && !loading && !user && (
          <button type="button" onClick={signInWithGoogle} className="mt-6 rounded-full bg-blush px-7 py-3 text-sm text-white">{t.header.account.signInAria}</button>
        )}
        {enabled && !loading && user && <List key={user.id} user={user} />}
      </main>
      <Footer />
    </>
  )
}
