# Vibefy Charts

**English** · [O‘zbekcha](README.uz.md) · [Русский](README.ru.md)

Music charts, song info and lyrics. Plain HTML, CSS and JavaScript, no backend.

**Demo:** https://maqsudyusupov.github.io/vibefy-charts/

## Features
- Apple Music "most played" chart, iTunes top songs and albums, combined global hits
- Song page: details, artist bio, lyrics, links to YouTube, Spotify and Apple Music
- 30-second previews with a mini player
- Catalog search, favorites, genre filter, stats, CSV export
- English, Uzbek and Russian; light and dark themes; responsive layout

## Run locally
Open `index.html`. To refresh the Apple Music chart, run `python3 update.py` (Windows: `update.bat`).

## Deploy to GitHub Pages
1. Create an empty public repository named `vibefy-charts`.
2. In the project folder:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/maqsudyusupov/vibefy-charts.git
   git push -u origin main
   ```
3. Repository **Settings → Pages → Source: GitHub Actions**.
4. **Actions → Update chart and deploy → Run workflow**.

The workflow refreshes `data.js` daily.

## Project structure
| File | Purpose |
|---|---|
| `index.html`, `style.css`, `app.js` | The site |
| `data.js` | Apple Music chart snapshot |
| `update.py` | Builds `data.js` |
| `.github/workflows/update.yml` | Daily update and deploy |

## Data sources
Apple (charts, search, previews), LRCLIB and lyrics.ovh (lyrics), Wikipedia (artist info). Content belongs to its respective owners. This project is not affiliated with Apple.

## License
[MIT](LICENSE) — applies to the code only.
