# SCHEELEN® Executive Briefing – Landing Page

A single-page landing site where visitors request the **Executive Briefing** PDF by
entering their email address. On submit, a Google Apps Script backend automatically:

1. 📧 emails the Executive Briefing PDF to the visitor,
2. 🔔 notifies an internal mailbox that someone requested it,
3. 📊 logs the email address (with date) into a Google Sheet — a live "Excel" that
   can be checked every day.

The page is plain **HTML + CSS + JavaScript** (no build step) and is styled to match
[scheelen-institut.com](https://www.scheelen-institut.com) (Gordita font, brand colors,
real footer links).

---

## Project structure

```
.
├── index.html                  # the landing page (this is what gets hosted)
├── assets/
│   ├── logo.png                # SCHEELEN wordmark (header + footer)
│   ├── header.png              # hero banner image
│   ├── portrait.png            # Rolf Benzmann photo
│   ├── favicon.ico / *.png     # site icon (SCHEELEN brand mark)
│   └── fonts/                  # Gordita brand webfont
└── backend/
    └── Code.gs                 # Google Apps Script (the email/sheet backend)
```

> The Executive Briefing **PDF is not stored in this repo**. It is uploaded to Google
> Drive (see setup step 1) and delivered by the backend — keep it out of version control.

---

## How it works

```
[ index.html form ]  --POST email-->  [ Google Apps Script /exec ]
                                              |
                          +-------------------+-------------------+
                          |                   |                   |
                    sends PDF to        notifies internal     appends row to
                    the visitor         mailbox               Google Sheet
```

The page calls the backend by its full `https://script.google.com/.../exec` URL, so it
works from any host (GitHub Pages, Netlify, Scheelen's own server, or even a local file).

---

## ⚙️ Setup on the OFFICIAL Google account

> The backend was first wired up on a **test Google account**. To go live, repeat the
> setup once under the **official Scheelen account** (ideally the mailbox that should
> appear as the sender, e.g. `executivebriefing@scheelen-institut.de`). Then swap the
> URL in `index.html`. German menu names are given because the account UI is German.

### 1. Upload the PDF to Google Drive
- Sign in to **drive.google.com** with the official account.
- Upload the **Executive Briefing PDF** (provided separately — it is intentionally not
  kept in this repository).
- Open it and copy the **file ID** from the URL
  (`https://drive.google.com/file/d/`**`FILE_ID`**`/view`).
- It does **not** need to be public — the script reads it with the account's own access.

### 2. Create the Google Sheet (the live "Excel")
- Go to **sheets.google.com** → **Leere Tabelle** (Blank spreadsheet).
- Name it e.g. `Executive Briefing – Anfragen`. This is the sheet to check daily.

### 3. Add the script
- In that sheet: **Erweiterungen → Apps Script** (Extensions → Apps Script).
- Delete the sample code and paste the full contents of [`backend/Code.gs`](backend/Code.gs).
- At the top, set:
  ```js
  const PDF_FILE_ID  = "PASTE_FILE_ID_FROM_STEP_1";
  const NOTIFY_EMAIL = "julia.winkler@scheelen-institut.de";
  ```
- Click **Speichern** (Save) 💾.

### 4. Authorise
- In the function dropdown pick **`doGet`** → click **Ausführen** (Run).
- Approve the permissions: **Berechtigungen überprüfen** → choose the account →
  if warned, **Erweitert → Weiter zu … (unsicher)** → **Zulassen** (Allow).
  (This warning is normal for your own script.)

### 5. Deploy as a Web App
- **Bereitstellen → Neue Bereitstellung** (Deploy → New deployment).
- Gear ⚙️ → **Web-App**.
- **Ausführen als** (Execute as): **Ich** (Me).
- **Wer hat Zugriff** (Who has access): **Jeder** (Anyone).
- **Bereitstellen** (Deploy) → copy the **Web-App-URL** (ends in `/exec`).
- Test it in a browser: it should return `{"ok":true,...,"status":"running"}`.

### 6. Connect the page
- In `index.html`, find:
  ```js
  const BACKEND_URL = "...";
  ```
- Replace it with the `/exec` URL from step 5. Commit & push.

### Sender address (`executivebriefing@…`)
Emails are sent from whichever account runs the script. To send from
`executivebriefing@scheelen-institut.de`, either deploy the script under that mailbox's
account, or add it as a Gmail alias (**Einstellungen → Konten → Senden als**) and set the
`from` option in `Code.gs`.

### Re-deploying after code changes
**Bereitstellen → Bereitstellungen verwalten** → ✏️ → **Version: Neue Version** →
**Bereitstellen**. The `/exec` URL stays the same.

---

## 🌐 Hosting the page (GitHub Pages)

1. Push this repo to GitHub.
2. Repo **Settings → Pages** → Source: `main` branch, `/ (root)` → **Save**.
3. The site goes live at `https://<username>.github.io/scheelen1/`.

Keep `index.html` and the `assets/` folder together — all paths are relative.

---

## Notes / limits
- Gmail sending limits: consumer ~100 mails/day, Workspace ~1,500/day.
- The backend `/exec` URL is meant to be called publicly; it contains no secrets.
- Visitor PDF and the Sheet stay private — only the script accesses them.
