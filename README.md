# JAP Portfolio — Setup Guide

## 📁 File Structure
```
portfolio/
├── index.html          ← Main portfolio page
├── css/style.css       ← All styles
├── js/main.js          ← Interactions, email preview, form
├── data.json           ← Profile, skill, and certification image/data URLs
├── server.py           ← Flask backend (SMTP mailer)
├── requirements.txt    ← Python dependencies
└── .env.example        ← Copy this to .env
```

## 🚀 Quick Start

### 1. Set up environment
```bash
cp .env.example .env
# Edit .env with your Gmail credentials
```

### 2. Get a Gmail App Password
1. Enable 2FA on your Google account
2. Visit: https://myaccount.google.com/apppasswords
3. Create password for "Mail" → copy (no spaces)
4. Paste into `.env` as `APP_PASSWORD`

### 3. Install & run
```bash
pip install -r requirements.txt
python server.py
```

### 4. Open in browser
```
http://localhost:5000
```

## 🌐 Deploy to Render (Free)

1. Push to GitHub (make sure `.env` is in `.gitignore`)
2. Go to https://render.com → New Web Service
3. Connect your repo
4. Set:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python server.py`
5. Add environment variables in Render's dashboard:
   - `SMTP_USER` = your Gmail
   - `APP_PASSWORD` = your app password

## 📸 Updating Images and Visual Data

Update `data.json` instead of editing the HTML layout directly:

- `profile` — add hero profile image URLs. If you add more than one URL, the hero image changes automatically every random 10–15 seconds.
- `skills` — update skill categories and icons using `{ "name": "...", "img": "..." }`. Leave `img` blank for marker-only skills.
- `certifications` — update cert cards using `title`, `img`, `date`, `source`, and `type`. Leave `img` blank to use the fallback source label.

## 🔒 Security Notes
- `.env` is never committed to git
- App Password ≠ your real Gmail password  
- All form inputs are sanitized server-side
