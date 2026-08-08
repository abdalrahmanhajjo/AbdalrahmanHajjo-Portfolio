# Portfolio API

Express + MongoDB backend powering the inline‑editable portfolio. See the
top‑level [`SETUP.md`](../SETUP.md) for the full guide.

## Quick start

```bash
cp .env.example .env     # fill in MONGODB_URI, JWT_SECRET, OWNER_*, CLOUDINARY_*
npm install
npm run seed             # create owner + load starting content
npm run dev              # http://localhost:5000
```

## Structure

```
src/
  index.js            app wiring (CORS, cookies, routes, error handling)
  config/             env, db, cloudinary
  models/             User, Portfolio (projects as a typed subdocument)
  middleware/         auth (JWT cookie/Bearer), async + error handlers
  controllers/        auth, portfolio, project, upload
  routes/             /api/* route definitions
  seed.js + seedData  one‑shot seeding of the owner and content
```

## Security notes

- Single owner account; password hashed with bcrypt (cost 12).
- JWT in an httpOnly cookie (`SameSite=None; Secure` in prod) + Bearer fallback.
- Every mutating route is behind `requireAuth`. `GET /api/portfolio` is the only
  public data route.
- Login is rate‑limited (10 attempts / 15 min).
- Field whitelisting on portfolio sections and project updates.
- Image uploads: images only, 8 MB cap, streamed to Cloudinary (auto compression).
