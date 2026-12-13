# MSI App Mirror Website

Official static download & showcase website for **MSI App Mirror** (`v0.8.0` Testing Build), built for **GitHub Pages** with zero build dependencies.

- **Live URL (after enabling GitHub Pages):** `https://zousama-git.github.io/msi-app-mirror-website/`
- **App Repository:** `https://github.com/zousama-git/msi-app-mirror`

---

## Quick Customization

### 1. Set Your Beta Feedback Link
Open `js/app.js` and update `SITE_CONFIG.feedbackUrl`:
```js
feedbackUrl: "https://forms.gle/your-form-id", // or "mailto:you@example.com"
```

### 2. Swap or Add Screenshots & Gameplay Video
All showcase media lives in `assets/media/`:
- `showcase-gameplay.mp4` — Gameplay video tab
- `showcase-launcher.png` — Home & Games Dock tab
- `showcase-controls.png` — Controls Editor tab
- `showcase-settings.png` — 11-Tab Settings tab
- `showcase-custom.png` — Optional 5th custom showcase slot (shows a clean drop-in placeholder until added)

### 3. Auto-Updating `.exe` Download Button
On page load, `js/app.js` queries GitHub Releases for `zousama-git/msi-app-mirror` (including pre-releases) and automatically binds every Download button to the latest `.exe` installer asset, displaying its version tag and file size in MB.

---

## Deploy to GitHub Pages

1. Create an empty public repository named `msi-app-mirror-website` under `zousama-git` on GitHub.
2. Push this local repository:
   ```powershell
   git push -u origin main
   ```
3. In the GitHub repository, open **Settings &rarr; Pages**, set **Source** to **Deploy from a branch**, select `main` / `/ (root)`, and click **Save**.
