# Halo Arch Co. — React + Vite + Tailwind

Responsive storefront/prototype for Halo Arch Co.

## Included

- React + Vite + Tailwind CSS
- Responsive desktop + mobile navigation/layout
- Halo Arch Co. 3-arch logo and `Decor for Beautiful Moments` tagline
- Five design-category inspiration cards
- Inspiration modal for each category showing a decorated 3-arch setup with balloons/event styling
- `How It Works` section with the four-step customer flow
- Direct WhatsApp contact links for **+1 470 383 1727**
- Custom-design page where a customer can upload 3 images
- Per-arch zoom + horizontal/vertical positioning
- Arch proportions based on the supplied frame sizes, arranged tallest in the middle:
  - Left: 100 × 200 cm / 39 × 78 in (6.6 ft)
  - Center: 120 × 220 cm / 47 × 86 in (7.2 ft)
  - Right: 80 × 180 cm / 31 × 70 in (6 ft)
- Live preview shows the covers on their gold metal stands
- Optional organic balloon garland (full, half or base clusters) with up to 5 colors incl. chrome,
  clearly labelled as a decoration idea only — balloons are not included
- Client-side PNG download for the custom preview
- WhatsApp quote button with a prefilled message
- No backend required for the current flow

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

The project intentionally does not auto-attach the generated image to WhatsApp because a normal browser page cannot inject a file into a specific WhatsApp chat. The flow downloads the PNG, then opens the business WhatsApp chat so the customer can attach it.

## Google sign-in (AWS Amplify Gen 3)

Sign-in appears only when the build has a backend. Without one, the site works as before.

1. In Google Cloud, create an OAuth client of type "Web application". Put its client ID in `amplify.jsonc`.
2. Store the client secret in AWS (it never goes in the repository), then deploy:

   ```bash
   aws amplifygen3 var set GOOGLE_CLIENT_SECRET --secret --scope BACKEND --env preview
   aws amplifygen3 deploy --env preview
   ```

3. Get the backend URL with `aws amplifygen3 backend info --env preview`, and add
   `<backend URL>/auth/callback/google` to the OAuth client's authorized redirect URIs.

Requires AWS CLI 2.43 or later and Node.js 22.22 or later. The `production` environment has its
own backend: repeat steps 2 and 3 with `--env production`.
