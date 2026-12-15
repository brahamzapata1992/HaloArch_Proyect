import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useAuth } from '../auth'
import { useI18n } from '../i18n'
import { backend } from '../lib/backend'
import { EMPTY_PROFILE, US_STATES, invalidFields, toRow } from '../lib/profile'

const input = 'mt-1 w-full rounded-xl border bg-white px-3.5 py-3 text-[16px] outline-none transition focus:border-blush'

function Field({ id, label, error, className = '', children, ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[12px] font-medium text-ink/65">{label}</label>
      {children || <input id={id} name={id} aria-invalid={Boolean(error)} className={`${input} ${error ? 'border-red-400' : 'border-black/10'}`} {...props} />}
      {error && <p role="alert" className="mt-1 text-[12px] text-red-600">{error}</p>}
    </div>
  )
}

function ProfileForm({ user }) {
  const { t } = useI18n()
  const p = t.profile
  const [form, setForm] = useState(EMPTY_PROFILE)
  const [exists, setExists] = useState(false)
  const [status, setStatus] = useState('loading') // loading | loadError | ready | saving | saved | saveError
  const [bad, setBad] = useState([])
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    setStatus('loading')
    backend
      .from('profiles')
      .select(Object.keys(EMPTY_PROFILE).join(','))
      // Administrators can read every profile, so ask for this one.
      .eq('owner_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!alive) return
        // Never show an empty form over a profile that failed to load.
        if (error) return setStatus('loadError')
        setExists(Boolean(data))
        setForm(data ? { ...data, unit: data.unit ?? '' } : { ...EMPTY_PROFILE, full_name: user.name ?? '' })
        return setStatus('ready')
      })
    return () => { alive = false }
  }, [user.id, attempt])

  const set = (key) => (event) => {
    setForm((f) => ({ ...f, [key]: event.target.value }))
    setBad((b) => b.filter((k) => k !== key))
    setStatus((s) => (s === 'saved' || s === 'saveError' ? 'ready' : s))
  }

  async function save(event) {
    event.preventDefault()
    const row = toRow(form)
    const problems = invalidFields(row)
    setBad(problems)
    if (problems.length) {
      document.getElementById(problems[0])?.focus()
      return
    }
    setStatus('saving')
    const table = backend.from('profiles')
    const query = exists ? table.update(row).eq('owner_id', user.id) : table.insert(row)
    const { data, error } = await query.select('owner_id')
    if (error || !data?.length) return setStatus('saveError')
    setExists(true)
    return setStatus('saved')
  }

  if (status === 'loading') return <p className="mt-6 text-sm text-ink/55">{p.loading}</p>
  if (status === 'loadError') {
    return (
      <div className="mt-6 text-sm">
        <p role="alert">{p.loadError}</p>
        <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-3 rounded-full bg-blush px-5 py-2.5 text-white">{p.retry}</button>
      </div>
    )
  }

  const err = (key) => (bad.includes(key) ? p.errors[key] : '')

  return (
    <form onSubmit={save} noValidate className="mt-6 grid gap-4 sm:grid-cols-6">
      <Field id="full_name" label={p.fullName} className="sm:col-span-4" value={form.full_name} onChange={set('full_name')} error={err('full_name')} autoComplete="name" maxLength={100} />
      <Field id="phone" label={p.phone} className="sm:col-span-2" value={form.phone} onChange={set('phone')} error={err('phone')} type="tel" autoComplete="tel" maxLength={20} />

      <fieldset className="sm:col-span-6">
        <legend className="text-[12px] font-medium text-ink/65">{p.homeType}</legend>
        <div className="mt-2 flex gap-5 text-sm">
          {['house', 'apartment'].map((kind) => (
            <label key={kind} className="flex items-center gap-2">
              <input type="radio" name="home_type" value={kind} checked={form.home_type === kind} onChange={set('home_type')} />
              {p[kind]}
            </label>
          ))}
        </div>
      </fieldset>

      <Field id="street" label={p.street} className="sm:col-span-4" value={form.street} onChange={set('street')} error={err('street')} autoComplete="address-line1" maxLength={150} />
      <Field id="unit" label={form.home_type === 'apartment' ? p.unit : p.unitOptional} className="sm:col-span-2" value={form.unit} onChange={set('unit')} error={err('unit')} autoComplete="address-line2" maxLength={20} />
      <Field id="city" label={p.city} className="sm:col-span-3" value={form.city} onChange={set('city')} error={err('city')} autoComplete="address-level2" maxLength={80} />
      <Field id="state" label={p.state} error={err('state')} className="sm:col-span-1">
        <select id="state" name="state" value={form.state} onChange={set('state')} autoComplete="address-level1" aria-invalid={bad.includes('state')} className={`${input} ${bad.includes('state') ? 'border-red-400' : 'border-black/10'}`}>
          <option value="">—</option>
          {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field id="zip" label={p.zip} className="sm:col-span-2" value={form.zip} onChange={set('zip')} error={err('zip')} inputMode="numeric" autoComplete="postal-code" maxLength={10} />

      <div className="flex flex-wrap items-center gap-4 sm:col-span-6">
        <button type="submit" disabled={status === 'saving'} className="rounded-full bg-blush px-7 py-3 text-[12px] font-medium tracking-[.12em] text-white transition hover:bg-blushDark disabled:opacity-50">
          {status === 'saving' ? p.saving : p.save}
        </button>
        <p role="status" className="text-sm text-ink/60">{status === 'saved' ? p.saved : status === 'saveError' ? p.saveError : ''}</p>
      </div>
    </form>
  )
}

export default function Profile() {
  const { enabled, loading, user, signInWithGoogle } = useAuth()
  const { t } = useI18n()
  const p = t.profile
  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-2xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-4xl">{p.title}</h1>
        <p className="mt-2 text-sm text-ink/60">{p.intro}</p>
        {enabled && user && <Link to="/my-designs" className="mt-3 inline-block rounded-full border border-blush/50 bg-white px-4 py-2 text-[12px] font-medium">{t.designs.title} →</Link>}
        {!enabled && <p className="mt-6 text-sm">{p.unavailable}</p>}
        {enabled && loading && <p className="mt-6 text-sm text-ink/55">{p.loading}</p>}
        {enabled && !loading && !user && (
          <button type="button" onClick={signInWithGoogle} className="mt-6 rounded-full bg-blush px-7 py-3 text-sm text-white">{t.header.account.signInAria}</button>
        )}
        {enabled && !loading && user && <ProfileForm key={user.id} user={user} />}
      </main>
      <Footer />
    </>
  )
}
