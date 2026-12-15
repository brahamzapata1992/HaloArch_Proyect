// The only server code. It deletes user accounts, which needs more than the browser may do,
// and answers the app's page addresses. Everything else is served from dist/.
import { createServer } from 'node:http'
import { createServerAdmin } from '@aws-amplifygen3/auth-js/server'
import page from './page.generated.mjs'

// Keep in step with the routes in src/App.jsx and the build command in amplify.jsonc.
const PAGES = ['/custom-design', '/profile', '/my-designs', '/admin']

const backendUrl = process.env.AMPLIFY_BACKEND_URL
const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY

// Runs a database function as the person who is asking, so the database checks who they are.
async function rpc(name, token, args = {}) {
  const res = await fetch(`${backendUrl}/rest/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: key, authorization: token, 'content-type': 'application/json' },
    body: JSON.stringify(args),
  })
  return { ok: res.ok, data: res.ok ? await res.json().catch(() => null) : null }
}

async function readJson(req) {
  let body = ''
  for await (const chunk of req) {
    body += chunk
    if (body.length > 1000) throw new Error('body too large')
  }
  return JSON.parse(body)
}

export async function deleteUser(token, userId, admin) {
  if (!token?.startsWith('Bearer ')) return 401
  if (typeof userId !== 'string' || !userId || userId.length > 100) return 400
  const role = await rpc('my_role', token)
  if (!role.ok) return 401
  if (role.data !== 'owner') return 403
  // The token was just accepted by the database, so its subject can be trusted.
  const me = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).sub
  if (userId === me) return 400

  const { error } = await admin.deleteUser({ userId })
  // Already gone is fine: it lets a half-finished deletion be repeated.
  if (error && error.status !== 404) {
    console.error('delete user failed', error.status, error.code, error.message)
    return 502
  }
  const cleaned = await rpc('delete_user_data', token, { target: userId })
  return cleaned.ok ? 200 : 502
}

const server = createServer(async (req, res) => {
  const reply = (status) => {
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    res.end(JSON.stringify({ ok: status === 200 }))
  }
  try {
    const path = req.url.split('?')[0].replace(/\/$/, '')
    if ((req.method === 'GET' || req.method === 'HEAD') && PAGES.includes(path)) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' })
      return res.end(page)
    }
    if (req.method !== 'POST' || path !== '/api/delete-user') return reply(404)
    const { userId } = await readJson(req)
    // Signed with the app's own AWS role: no password or secret key is stored.
    const admin = createServerAdmin({ baseUrl: `${backendUrl}/auth`, region: process.env.AWS_REGION || 'us-east-1' })
    return reply(await deleteUser(req.headers.authorization, userId, admin))
  } catch (error) {
    console.error(error)
    return reply(500)
  }
})

if (process.env.PORT) server.listen(Number(process.env.PORT), process.env.HOST)
