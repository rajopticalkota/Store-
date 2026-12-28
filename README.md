# Raj Optical Kota — Vercel + Firebase + ImageKit

This package uses the newer supplied `index.html` as the site entry point and adds the Vercel serverless endpoint required by its existing ImageKit photo-upload code.

## Services
- Vercel: hosts the website and `/api/imagekit-auth` endpoint.
- Firebase Realtime Database: continues to hold the existing store catalogue and app data using the Firebase project already configured in `index.html`.
- ImageKit: receives newly uploaded product photos. The browser requests a short-lived signature from the Vercel API; the ImageKit private key stays on Vercel.

## Vercel environment variables
Add these in Project Settings → Environment Variables for Production (and Preview if needed):
- `IMAGEKIT_PUBLIC_KEY` — ImageKit public key
- `IMAGEKIT_PRIVATE_KEY` — ImageKit private key

Do not put the private key in `index.html`, GitHub, or a public environment variable. After adding/changing variables, redeploy the project.

## Deploy
Upload the contents of this folder to the root of the existing GitHub repository, keeping `index.html`, `vercel.json`, and the `api` folder at the repository root. Then deploy that repository on Vercel.

## Important data-preservation note
The existing Firebase project configuration and the supplied site's current data paths are retained. This package does not import, clear, migrate, or delete Firebase data. Keep the same Firebase project and database. Take/keep a Firebase JSON backup before changing database rules or deploying. The supplied page still reads and writes the existing Firebase catalogue; this package does not by itself guarantee 5,000-item pagination or remove the Firebase Spark download-limit warning. Those require a separately tested database/query and billing plan change.

## Check the API
After deployment, opening `/api/imagekit-auth` with a browser GET request should return `405 Method Not Allowed`; that indicates the route is present. Actual uploads call it using POST from the store.
