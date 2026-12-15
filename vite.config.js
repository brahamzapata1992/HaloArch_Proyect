import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Amplify sets these two at build time. Both are public values (never secrets).
// Without them the site builds as before, just with sign-in hidden.
export default defineConfig({
  plugins: [react()],
  define: {
    __BACKEND_URL__: JSON.stringify(process.env.AMPLIFY_BACKEND_URL || ''),
    __BACKEND_KEY__: JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY || ''),
  },
})
