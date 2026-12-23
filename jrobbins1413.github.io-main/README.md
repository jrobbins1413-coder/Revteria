# EE Command Center

## Put it online (Windows, no installs)
1. Right-click the zip, choose Extract All.
2. Get a free Gemini key at https://aistudio.google.com (Get API key). Don't turn on billing if you want to stay free.
3. On github.com, create a **private** repository. Choose "uploading an existing file" and drag in everything inside the extracted folder (including the api and src folders). Commit.
4. On vercel.com, sign in with GitHub, choose Add New > Project, and import the repository. The framework should show as Vite.
5. Before deploying, add environment variables:
   - GEMINI_API_KEY: your key
   - APP_PASSWORD: a long password you make up
6. Deploy, open the site, and send a chat message. It asks for your password once.
7. Move your data: in the old app, Settings > Export JSON. In the new one, paste it and choose Import JSON.

## Garmin later
1. In Garmin Connect on the web, create a Personal API key.
2. Add it in Vercel as GARMIN_PERSONAL_API_KEY and redeploy.
3. Finish the NEXT STEP note in api/garmin.js so real numbers replace the samples.

## Updating
Upload changed files to GitHub; Vercel redeploys on its own.

## Privacy
Google may use and review free-tier Gemini chats. The chat sends your dashboard data, so leave out anything private.
