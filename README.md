# Hopcrate

A full stack 3D courier website (example brand) by Progriso: instant quotes, booking, live 3D parcel tracking and a booking desk.

**Live:** https://hopcrate.netlify.app

Built with Next.js, React, three.js and MongoDB. Every 3D object (rider, scooter, van, city, parcel) is made in code. No photos, no downloaded models.

## Run it

```bash
npm install
npm run dev -- -p 3010
```

The first run makes `.env.local` with an admin password inside, and starts a small local database. Open http://localhost:3010, and `/admin` for the booking desk.

## Put it online

Set `MONGODB_URI`, `MONGODB_DB=hopcrate`, `ADMIN_PASSWORD` (10+ characters) and `SESSION_SECRET` (32+ characters) in your host, then deploy. `netlify.toml` is ready for Netlify.

## Where things are

| Change | File |
|---|---|
| Phone, email, address, hours | `lib/company.ts` |
| Prices, sizes, speeds | `lib/rates.ts` |
| Areas on the map | `lib/city.ts` |
| Colors and layout | `app/globals.css` |
| Questions and answers | `lib/questions.ts` |
| Sample tracking numbers | `lib/samples.ts` |
| 3D models | `scene/build.js` |
| Home page story | `scene/main.js` |
| Live tracking view | `scene/track.js` |
| Van, courier and size scenes | `scene/small.js` |

## Sample tracking numbers

| Status | Code |
|---|---|
| Booked | `HOP-SAMPL-E2222` |
| Collected | `HOP-SAMPL-E3333` |
| On the way | `HOP-SAMPL-E4444` |
| Delivered | `HOP-SAMPL-E5555` |
| Cancelled | `HOP-SAMPL-E6666` |

Fonts: Archivo and Figtree (SIL Open Font License). Bookings and messages delete themselves after 30 days.
