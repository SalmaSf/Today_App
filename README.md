# Today — a one-day planner

> *You only have to handle today.*

A minimal web app for people who find anxiety in future-thinking.
You can only add plans for the current day. Deadlines and birthdays exist as quiet "anchors" — visible so nothing sneaks up on you, but not yours to worry about today. Tasks reset automatically each morning.

---

## Tech stack

| Layer     | Tool                          |
|-----------|-------------------------------|
| Framework | React 18 + Vite               |
| Database  | Firebase Firestore (real-time)|
| Auth      | Firebase Anonymous Auth       |
| Hosting   | Vercel (free)                 |
| Fonts     | Instrument Serif + DM Sans    |

---

## Step 1 — Install dependencies

Make sure you have Node.js 18+ installed (`node --version`).

```bash
cd today-app
npm install
```

---

## Step 2 — Set up Firebase

### 2a. Create a Firebase project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → give it a name (e.g. `today-app`) → continue
3. Disable Google Analytics if you don't want it → **Create project**

### 2b. Add a web app

1. In your project dashboard, click the **</>** (web) icon
2. Give the app a nickname (e.g. `today-web`) → **Register app**
3. You'll see a `firebaseConfig` object — **copy it**

### 2c. Paste config into the project

Open `src/lib/firebase.js` and replace the placeholder values:

```js
const firebaseConfig = {
  apiKey:            "your-api-key",
  authDomain:        "your-project.firebaseapp.com",
  projectId:         "your-project-id",
  storageBucket:     "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123:web:abc123",
}
```

### 2d. Enable Firestore

1. In Firebase console → **Build → Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (you'll lock it down later)
4. Choose a region close to Sweden, e.g. `europe-west1`

### 2e. Enable Anonymous Authentication

1. Firebase console → **Build → Authentication**
2. Click **Get started** → **Sign-in method** tab
3. Click **Anonymous** → toggle **Enable** → **Save**

---

## Step 3 — Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — the app is running!

---

## Step 4 — Deploy to Vercel (free hosting)

### 4a. Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/today-app.git
git push -u origin main
```

### 4b. Deploy on Vercel

1. Go to [https://vercel.com](https://vercel.com) → **Sign up with GitHub**
2. Click **Add New → Project** → import your `today-app` repo
3. Vercel auto-detects Vite — just click **Deploy**
4. Done! You'll get a URL like `https://today-app-xyz.vercel.app`

### 4c. Install on your phone (PWA)

- On **iPhone**: open the URL in Safari → Share button → **Add to Home Screen**
- On **Android**: open in Chrome → three dots menu → **Add to Home Screen**

It will appear as an app icon on your home screen.

---

## Step 5 — Lock down Firestore (before you share the URL)

In Firebase console → Firestore → **Rules** tab, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Click **Publish**. Now only you can read/write your own data.

---

## Project structure

```
today-app/
├── index.html                  # Entry point + font imports
├── vite.config.js
├── package.json
├── firestore.rules             # Security rules
└── src/
    ├── main.jsx                # React root
    ├── App.jsx                 # Main app shell + header
    ├── index.css               # All styles (design tokens, components)
    ├── lib/
    │   └── firebase.js         # Firebase init — PASTE YOUR CONFIG HERE
    ├── hooks/
    │   ├── useAuth.js          # Anonymous auth
    │   ├── useTasks.js         # Today's tasks (auto-resets daily)
    │   └── useAnchors.js       # Deadlines & important dates
    └── components/
        ├── TaskList.jsx        # Task UI + add form
        └── AnchorList.jsx      # Anchors UI + add form
```

---

## How it works

- **Tasks** are tagged with today's date (`YYYY-MM-DD`). When you open the app on a new day, yesterday's tasks are automatically deleted from Firestore. Today is a clean slate.
- **Anchors** persist indefinitely until you delete them. They're sorted by date and labelled with how many days away they are.
- **Auth** is anonymous — no account needed. Firebase assigns a unique ID to your browser/device automatically. Your data is private and only readable by you.

---

## Possible future features

- [ ] Recurring anchors (e.g. weekly grocery run)
- [ ] End-of-day reflection prompt
- [ ] Gentle nudge if you open the app and have nothing planned
- [ ] Passcode lock for privacy
- [ ] Optional daily email/notification summary

---

*Built for presence, not productivity.*
