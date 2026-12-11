# Birthday Gift Web App (Vanilla HTML/CSS/JS)

## What this is
A complete, responsive, multi-page romantic birthday web app with:
- QR/passcode unlock gate (`index.html`)
- 4-photo Polaroid memory gallery with lightbox (`memories.html`)
- Interactive love letter envelope (`letter.html`)
- Interactive birthday cake/candles finale (`surprise.html`)
- Shared styling and logic (`css/styles.css`, `js/app.js`)

## Folder structure
- `index.html`
- `memories.html`
- `letter.html`
- `surprise.html`
- `css/styles.css`
- `js/app.js`
- `assets/images/photo1.jpg` ... `photo4.jpg` (add your own)
- `assets/music/our-song.mp3` (add your own)

## Customize (important)
1. **Her name / your name**
   - Replace `[Her Name]` in `index.html`, `memories.html`, `letter.html`, `surprise.html`.
   - Replace `[Your Name]` in `letter.html` and `surprise.html`.
   - You can also set `CONFIG.HER_NAME` in `js/app.js` (used for JS-injected name spots).

2. **Passcode + unlock link**
   - In `js/app.js`, edit:
     - `CONFIG.SECRET_PASSCODE` (manual passcode)
     - `CONFIG.UNLOCK_KEY` / `CONFIG.UNLOCK_VALUE` (QR/query unlock)
   - Default unlock URL: `index.html?unlock=birthday2026`

3. **Photos and captions**
   - Put your photos in `assets/images/` named `photo1.jpg` to `photo4.jpg` (or update paths in `memories.html`).
   - Edit visible captions in `memories.html`.
   - Edit longer memory stories in `js/app.js` under `CONFIG.MEMORIES`.

4. **Love letter**
   - Edit the letter content/signature in `letter.html`.

5. **Music**
   - Put your song file at `assets/music/our-song.mp3` (or update the `<audio>` `src` in the inner pages).

## How to run
Because this uses `sessionStorage` and relative page navigation, run it with a local web server (recommended):

### Option A (Python)
```bash
python -m http.server 8000
```
Then open: `http://localhost:8000/index.html`

### Option B (VS Code Live Server)
Right-click `index.html` and choose "Open with Live Server".

## QR code note
The "View / Download Entry QR Code" button on `index.html` generates a QR image using a public QR image endpoint, so that QR preview/download needs an internet connection. The **unlock link itself** still works offline; you can also copy it and generate a QR with any tool.

## Notes
- Inner pages redirect back to `index.html` unless unlocked.
- Unlock state is saved in `sessionStorage` (lasts for the browser tab/session).
- Music play state/time is also saved in `sessionStorage` for smoother page-to-page listening (after the first user play gesture).
