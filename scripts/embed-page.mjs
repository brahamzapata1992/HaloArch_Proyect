// Hands the built page to the server, which answers it on the app's own addresses.
import { readFileSync, writeFileSync } from 'node:fs'

const html = readFileSync('dist/index.html', 'utf8')
writeFileSync('server/page.generated.mjs', `export default ${JSON.stringify(html)}\n`)
