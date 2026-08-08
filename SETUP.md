# Editable Portfolio — Full‑Stack Setup

This portfolio is now a **dynamic, inline‑editable site**. Visitors see the normal
portfolio. When you (the owner) log in, an **Edit Mode** toggle appears and you can
edit text, swap images, and add/edit/delete/reorder projects **directly on the page**
— no admin dashboard. Changes auto‑save to MongoDB.

```
┌────────────────────┐        REST + JWT cookie        ┌────────────────────┐
│  React frontend     │  ───────────────────────────▶  │  Express API        │
│  (Vite, this repo)  │                                 │  /server            │
│  Vercel / Netlify   │  ◀───────────────────────────  │  Render / Railway   │
└────────────────────┘          JSON content           └─────────┬──────────┘
                                                                   │
                                                          ┌────────▼────────┐   ┌────────────┐
                                                          │  MongoDB Atlas   │   │ Cloudinary │
                                                          └─────────────────┘   └────────────┘
```

## What you need (free tiers all work)

- **Node.js** 18+
- **MongoDB** — local, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- **Cloudinary** account (free) for image uploads — https://cloudinary.com

---

## 1. Backend (`/server`)

```bash
cd server
cp .env.example .env        # then fill in the values (see below)
npm install
npm run seed                # creates your owner account + loads current content
npm run dev                 # starts the API on http://localhost:5000
```

### `server/.env` values

| Variable | What it is |
|---|---|
| `MONGODB_URI` | Mongo connection string (Atlas SRV string or `mongodb://127.0.0.1:27017/portfolio`) |
| `JWT_SECRET` | Long random string — `openssl rand -base64 48` |
| `OWNER_EMAIL` / `OWNER_PASSWORD` | Your login. Used by `npm run seed` to create the single owner account |
| `CLIENT_ORIGINS` | Comma‑separated frontend origins allowed by CORS, e.g. `http://localhost:3000,https://you.vercel.app` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | From your Cloudinary dashboard |

> `npm run seed` is safe to re‑run. It re‑applies the starting content **and resets
> the owner password to `OWNER_PASSWORD`**, which is handy if you ever lock yourself out.

---

## 2. Frontend (this repo root)

```bash
cp .env.example .env        # set VITE_API_URL=http://localhost:5000
npm install
npm run dev                 # http://localhost:3000
```

---

## 3. Editing the site

1. Open the site. Bottom‑right there's a discreet **🔒 lock button** → click it.
2. Log in with your `OWNER_EMAIL` / `OWNER_PASSWORD`.
3. A toolbar appears. Click **Edit Mode**.
4. Now everything with a dashed/green outline is editable:
   - **Text** — click and type. Saves automatically on blur (Esc cancels, Enter commits single‑line fields).
   - **Images** — hover and click **Replace** to upload (goes to Cloudinary).
   - **Projects** — add, delete, reorder (↑/↓), and edit every field/tech tag/link.
   - **Skills / Certifications / Services** — add and remove list items inline.
5. Autosave runs continuously; the toolbar shows **Saving… / Saved**. There's also a
   manual **Save** button. Click **Editing — ON** again (eye icon) to exit, or **Log out**.

---

## 4. Deploying (split hosting)

### Backend → Render / Railway
- Root directory: `server`
- Build: `npm install` · Start: `npm start`
- Set all the `server/.env` variables in the host dashboard.
- After first deploy, run the seed once (Render/Railway shell): `npm run seed`.

### Frontend → Vercel / Netlify
- Build command: `npm run build` · Output dir: `build`
- Env var: `VITE_API_URL=https://<your-backend-host>`

### Cross‑site cookies
Because the frontend and backend are on different domains, the auth cookie is sent
with `SameSite=None; Secure` in production (handled automatically when
`NODE_ENV=production`). The app also stores the JWT as a Bearer‑token fallback for
browsers that block third‑party cookies, so login works either way. Make sure the
backend is served over **HTTPS** in production.

---

## API reference

| Method | Route | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/login` | – | Log in (sets cookie, returns token) |
| `POST` | `/api/logout` | – | Clear session |
| `GET`  | `/api/me` | ✅ | Current user |
| `GET`  | `/api/portfolio` | – | Public content |
| `PUT`  | `/api/portfolio` | ✅ | Update one or more sections |
| `POST` | `/api/projects` | ✅ | Add a project |
| `PUT`  | `/api/projects/:id` | ✅ | Update a project |
| `DELETE` | `/api/projects/:id` | ✅ | Delete a project |
| `PUT`  | `/api/projects/reorder` | ✅ | Reorder (`{ order: [ids] }`) |
| `POST` | `/api/upload-image` | ✅ | Upload an image (multipart field `image`) |

All mutating routes require a valid JWT (cookie or `Authorization: Bearer`). Login is
rate‑limited. If the backend is unreachable, the frontend falls back to bundled
default content so the public site never breaks.
