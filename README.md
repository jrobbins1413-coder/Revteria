# Revteria

A study and fitness tracking dashboard built with React, Vite, and Tailwind CSS to track classes, tasks, goals, habits, supplies, and study notes.

## How to Use It

### 1. Set Up the Codebase
1. Clone or download the repository to your computer.
2. Open the project in your editor or code environment.
3. Update `package.json`, `index.html`, and `main.jsx` as needed so starter data, titles, and the `revteria-v1` storage key fit your setup without leftover labels or personal details.

### 2. Deploy on Vercel
1. Push your updated project files to your own GitHub repository.
2. Import the repository into Vercel.
3. Keep the default Vite build settings (`npm run build` and output directory `dist`) and deploy.

### 3. Customize Your Setup
* **Starter data & storage:** Default sample data lives in the app's seed configuration, and your entries are saved in your browser's `localStorage` under `revteria-v1` so each browser session keeps its own data independently.
* **Personalizing sections:** Update the sample items, labels, and categories in the code to match your own classes, tasks, goals, habits, supplies, and study notes.

### 4. Add AI (API Direction)
* **Direction:** **App -> AI Provider -> App** (your app sends a prompt or study/fitness summary request to an AI API and receives generated text or feedback back to display or store).
* **How to wire it up:** Send requests through a server-side endpoint rather than exposing private API keys in browser code, handle missing keys gracefully so the dashboard still works without AI, and check your AI provider's terms before sharing your code.

### 5. Add Garmin Connect (API Direction)
* **Direction:** **Garmin Connect -> App** for importing health/activity data (such as daily metrics or completed workouts), or **App -> Garmin Connect** if you use training/course endpoints to push workouts or routes to compatible devices.
* **How to wire it up:** Register an app in the Garmin Connect Developer Program and use **OAuth 2.0** (OAuth 1.0 support is ending on December 31, 2026) to authorize access and refresh tokens. Pull or sync the allowed metrics into your dashboard views (such as `localStorage` under `revteria-v1`) and follow Garmin's attribution rules wherever Garmin-derived data appears. *(Note: Garmin has had program application pauses and tier updates, so check Garmin's developer portal for current access rules.)*

## Usage Terms

Created by `jrobbins1413-coder`. Personal, non-commercial use is permitted with attribution; commercial use, selling, or claiming the software as your own is not permitted without prior written permission. See `TERMS.md` (or `LICENSE.md`) for full details.
