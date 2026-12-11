# Virtual Tour Baruppu' — Toraja Cultural Heritage in 360°

An interactive 360° virtual tour of Baruppu', North Toraja, showcasing local traditions such as **Ma'nene'** and **Mangrara Banua**. Built for the **North Toraja Tourism Office (Dinas Pariwisata Toraja Utara)**.

Visitors can explore panoramic locations and click on hotspots to learn about each tradition. Administrators manage the panoramas, hotspots and visitor testimonials from a dashboard, without touching code.

## Features

**Public site**
- 360° panorama viewer (Panolens.js + Three.js) with auto-rotate, arrows between locations and a location picker
- Clickable info hotspots placed in 3D space (x/y/z), each linked to a cultural tradition
- Visitor testimonials with star ratings, pagination and admin replies
- Toraja-inspired design (Tongkonan red and ochre), light/dark mode, responsive layout

**Admin dashboard**
- Login with bcrypt-hashed passwords and an httpOnly JWT cookie (8 hours)
- CRUD for panoramas, including image upload and display order
- CRUD for traditions/hotspots and their position inside a panorama
- Testimonial moderation and replies
- Dashboard statistics (Recharts)

## Security

- Every write endpoint (`POST`/`PUT`/`DELETE` on panorama, tradisi and testimoni) requires an admin session. Reading stays public.
- The session lives in an `HttpOnly`, `SameSite=Strict` cookie, so page scripts cannot read it.
- Login is limited to 5 attempts per minute per IP. Old plaintext passwords still work once and are re-hashed with bcrypt automatically.
- Uploads accept only JPG/PNG/WebP up to 25 MB, get random file names, and replaced or deleted images are removed from disk.
- Hotspot popups are built with `textContent`, so text from the database cannot inject HTML or scripts.
- Database credentials and `JWT_SECRET` come from environment variables, never from code.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 16 (Pages Router), React 19, TypeScript, Tailwind CSS, Framer Motion, lucide-react |
| 3D / 360° | Three.js, Panolens.js |
| Backend | Next.js API Routes, Formidable (file upload), jsonwebtoken, bcryptjs |
| Database | MySQL / MariaDB (`mysql2`) |
| Tooling | ESLint 9 (flat config), self-hosted fonts via Fontsource |

## Project structure

```
db/schema.sql              # tables for admin, panorama, tradisi, testimoni
scripts/create-admin.mjs   # create or reset an admin account
src/
├─ pages/
│  ├─ index.tsx            # landing page
│  ├─ tour.tsx             # 360° viewer + hotspots
│  ├─ testimoni.tsx        # visitor testimonials
│  ├─ admin/               # login, dashboard, panorama, tradisi, testimoni
│  └─ api/                 # REST endpoints (panorama, tradisi, testimoni, admin/*)
├─ components/             # Navbar, AdminNavbar, Footer, Logo, Loader
├─ hooks/                  # useDarkMode, useAdmin
└─ lib/                    # db pool, auth (JWT cookie), upload helpers
```

## Running locally

Requirements: **Node.js 20.9+** and MySQL 8 / MariaDB 10.4+.

```bash
git clone https://github.com/aybs13/Virtual_tour-js.git
cd Virtual_tour-js
npm install
mysql -u root -p < db/schema.sql        # creates db_wisata and its tables
cp .env.example .env.local              # then fill in DB_* and JWT_SECRET
npm run create-admin -- admin <password>
npm run dev                             # http://localhost:3000
```

Generate a `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

An existing `db_wisata` database keeps working: `schema.sql` only creates tables that are missing, and old plaintext admin passwords are upgraded on the next login.

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Roadmap

- [ ] Deploy a public demo
- [ ] Audio narration for each hotspot
- [ ] English version of the tour

## Author

**Ayub Rantesalu** — [GitHub](https://github.com/aybs13) · ayubrantesalu7@gmail.com
