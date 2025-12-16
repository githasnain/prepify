# Prepify – Password Reset & Verification Guide

This guide explains how to **verify and re‑verify** the password reset flow for Prepify, both locally and on your production deployment (same remote PostgreSQL database).

> Important: You are already using a **remote PostgreSQL database** (Neon). The same database can be reused for local and production, but be careful – data is shared. For heavy testing, consider a separate staging database.

---

## 1. Environment Checklist

### Backend (`backend/.env`)

Make sure these variables are set (do **not** commit `.env`):

```env
DATABASE_URL="postgresql://...your-remote-db-url..."
JWT_SECRET="your-long-random-jwt-secret"
PASSWORD_RESET_SECRET="your-long-random-reset-secret"
APP_BASE_URL="http://localhost:3000"   # for local testing
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

### Prisma Migrations

After pulling the repo or updating the schema:

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

This updates your **remote** database schema (Neon).

---

## 2. Local Password Reset Flow (Without SMTP)

For development, the API returns a `resetUrl` in the JSON response so you can test without an email provider.

### Step 1 – Start services

```bash
# Terminal 1 – Backend
cd backend
npm install
npx prisma migrate dev
npm run dev

# Terminal 2 – Frontend
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

### Step 2 – Confirm current password works

1. Login with an existing account (e.g. `candidate@mockinterview.com`).
2. Verify dashboard loads → logout.

### Step 3 – Request reset link

1. Go to `/login` → click **“Forgot your password?”**.
2. You land on `/forgot-password`.
3. Enter the email you want to reset (e.g. `candidate@mockinterview.com`) and submit.
4. You should see a success message like:

   > If an account exists for this email, a reset link has been generated.

### Step 4 – Get reset URL from API

1. Open **DevTools → Network**.
2. Find the `POST /api/auth/forgot-password` request.
3. Check the **Response** tab. You should see:

   ```json
   {
     "message": "...",
     "resetUrl": "http://localhost:3000/reset-password?token=RAW_TOKEN",
     "expiresAt": "..."
   }
   ```

4. Copy the **`resetUrl`**.

### Step 5 – Reset the password

1. Paste the `resetUrl` into your browser.
2. You should see `/reset-password?token=RAW_TOKEN`.
3. Enter a new password and confirm it (min 6 chars).
4. Click **Reset Password**.

Expected:

- Green success message: *“Password reset successfully. Redirecting...”*.
- Browser redirects to `/dashboard`.

### Step 6 – Verify new password & session revocation

1. Logout.
2. Try logging in with the **old** password → should fail.
3. Login with the **new** password → should succeed.
4. If you had another tab logged in with the same user, refreshing it should log out (because `tokenVersion` changed).

---

## 3. Production Password Reset Flow (Vercel)

When you deploy to Vercel, use the **same database URL** if you want to share data between local and production.

### Backend Env Vars (Vercel Project → Settings → Environment Variables)

```text
DATABASE_URL = your Neon URL
JWT_SECRET = strong-random-string
PASSWORD_RESET_SECRET = different-strong-random-string
APP_BASE_URL = https://your-frontend.vercel.app
NODE_ENV = production
FRONTEND_URL = https://your-frontend.vercel.app
```

Re‑deploy the backend after adding/updating variables.

### Frontend Env Vars (Vercel)

```text
VITE_API_URL = https://your-backend.vercel.app/api
```

Re‑deploy the frontend.

### Production Testing Steps

1. Go to your production frontend: `https://your-frontend.vercel.app`.
2. Repeat the same flow as in local:
   - `/login` → “Forgot your password?” → `/forgot-password`.
   - Submit email.
3. Check the **Network** response from `POST /api/auth/forgot-password`:
   - For now, you will still see `resetUrl` in JSON (for testing).  
     In a real SMTP setup you would hide this and only send via email.
4. Open the `resetUrl` on production (points to `/reset-password?token=...` on your production frontend).
5. Set new password → verify login using new credentials.

> When you later plug in a real SMTP service, keep the hashing + tokenVersion logic the same; only replace the part that returns `resetUrl` with an email‑send call.

---

## 4. Git & GitHub Workflow (Quick)

From project root:

```bash
git status          # check tracked files
git add .
git commit -m "Finalize Prepify with password reset and Vercel docs"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

After pushing, connect the GitHub repo to Vercel (Frontend & Backend projects) or continue using the CLI deploys.

---

## 5. What to Re‑Verify Before Each Deploy

- [ ] `npm run build` succeeds in both `backend` and `frontend`.
- [ ] All env vars are present locally and in Vercel.
- [ ] Forgot‑password flow works end‑to‑end (email → reset → login).
- [ ] Booking flow works: create interview, answer, feedback, history.
- [ ] Role‑based routes: Candidate, Interviewer, Admin behave correctly.
- [ ] No `.env` files are committed (only `.env.example` and this guide).

With these steps you can confidently test and re‑test password resets and other flows both locally and on your Vercel production deployment.


