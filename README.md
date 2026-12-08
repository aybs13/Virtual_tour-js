# Virtual Tour Baruppu' — Toraja Cultural Heritage in 360°

An interactive 360° virtual tour of Baruppu', North Toraja, showcasing local traditions such as **Ma'nene'** and **Mangrara Banua**. Built for the **North Toraja Tourism Office (Dinas Pariwisata Toraja Utara)**.

Visitors can explore panoramic locations and click on hotspots to learn about each tradition. Administrators manage the panoramas, hotspots and visitor testimonials from a dashboard, without touching code.

## Features

**Public site**
- 360° panorama viewer (Panolens.js + Three.js) with auto-rotate and navigation between locations
- Clickable info hotspots placed in 3D space (x/y/z), each linked to a cultural tradition
- Visitor testimonials
- Light and dark mode, responsive layout, Framer Motion animations

**Admin dashboard**
- JWT-based admin login
- CRUD for panoramas, including image upload and display order
- CRUD for traditions/hotspots and their position inside a panorama
- Testimonial moderation
- Dashboard statistics (Recharts)

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 14 (Pages Router), React 18, TypeScript, Tailwind CSS, Framer Motion |
| 3D / 360° | Three.js, Panolens.js |
| Backend | Next.js API Routes, Formidable (file upload), JSON Web Token |
| Database | MySQL (`mysql2`) |

## Project structure

```
src/
├─ pages/
│  ├─ index.tsx            # landing page
│  ├─ tour.tsx             # 360° viewer + hotspots
│  ├─ testimoni.tsx        # visitor testimonials
│  ├─ admin/               # login, dashboard, panorama, tradisi, testimoni
│  └─ api/                 # REST endpoints (panorama, tradisi, testimoni, admin)
├─ components/             # Navbar, AdminNavbar, Loader
├─ context/ThemeContext.tsx
└─ lib/db.ts               # MySQL connection pool
```

## Running locally

Requirements: Node.js 18+ and MySQL.

```bash
git clone https://github.com/aybs13/Virtual_tour-js.git
cd Virtual_tour-js
npm install
```

1. Create a MySQL database named `db_wisata` with the tables `tb_panorama`, `tb_tradisi`, `tb_dokumentasi`, `testimoni` and `admin`.
2. Adjust the connection settings in `src/lib/db.ts`.
3. Start the dev server:

```bash
npm run dev   # http://localhost:3000
```

## Roadmap

- [ ] Move database credentials and the JWT secret into environment variables (`.env.local`)
- [ ] Hash admin passwords with bcrypt (the dependency is already installed)
- [ ] Add a SQL schema / seed file to make setup one command
- [ ] Deploy a public demo

## Author

**Ayub Rantesalu** — [GitHub](https://github.com/aybs13) · ayubrantesalu7@gmail.com
