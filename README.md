# Smart Study Space Finder (demo)

A web app for finding a free study space on campus. It shows live occupancy, lets you check in and check out, and lets students report how busy a place is.
This is a prototype: the data is made up and resets every time the backend restarts.

```
backend/   Java 17 + Spring Boot 3.5 (REST, JPA, H2, SSE, @Scheduled sensor simulator)
frontend/  React + TypeScript (Vite) + Tailwind CSS
```

## Running

You need Java 17+, Maven, and Node 20+.

```bash
# terminal 1 – API on http://localhost:8080
cd backend && mvn spring-boot:run

# terminal 2 – app on http://localhost:5173 (proxies /api to the backend)
cd frontend && npm install && npm run dev
```

To try it on a phone, open `http://<your-computer-IP>:5173` on the same Wi-Fi.
Open the app in two windows, check in from one, and you'll see the change in the other.

Tests: `cd backend && mvn test`

## Sign-in

Only student e-mail addresses can sign in. The allowed domains are set in `auth.allowed-domains` (`application.properties`); currently `student.pwr.edu.pl`, so try e.g. `123456@student.pwr.edu.pl`.
This is a prototype: there is **no password or e-mail verification**, the domain check is the only gate. Sessions are kept in memory, so after a backend restart everyone has to sign in again.
Viewing (`GET`, the SSE stream) is public. Check-in, check-out and reports need `Authorization: Bearer <token>`.

## What the demo does

- 9 demo spaces (libraries, halls, group rooms) with a 🟢 free / 🟡 busy / 🔴 full status and "X of Y seats free". A space is "free" when at least 30% of its seats are free.
- Filters: quiet, power sockets, group work, open now, favourites. You can also sort by most free seats.
- Space details: opening hours, amenities, building/floor, "updated X min ago", and a photo placeholder.
- Check-in / check-out. The server remembers which space each student is in, one at a time: checking in somewhere else frees the previous seat.
- "Quiet / crowded / full" feedback, summarised over the last 30 minutes.
- Sensor simulator: every 4 s, 1–3 random spaces change by ±3 people.
- Live sync over Server-Sent Events. A card flashes when its space changes.

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/auth/config` | Allowed e-mail domains |
| POST | `/api/auth/login` | Body `{"email":"..."}` → `{token, user}` (403 for other domains) |
| GET | `/api/auth/me` | The signed-in student and their current check-in |
| POST | `/api/auth/logout` | End the session |
| GET | `/api/spaces?quiet=&sockets=&groupWork=&openNow=` | List spaces, with optional filters |
| GET | `/api/spaces/{id}` | Space details |
| POST | `/api/spaces/{id}/check-in` | Take a seat (needs sign-in; 409 when full) |
| POST | `/api/spaces/{id}/check-out` | Free your seat (needs sign-in; 409 if you are not checked in there) |
| POST | `/api/spaces/{id}/reports` | Body `{"level":"QUIET"\|"CROWDED"\|"FULL"}` |
| GET | `/api/spaces/stream` | SSE: `snapshot` on connect, then `space-update` |

H2 console: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:studyspaces`, user `sa`).

## Configuration (`backend/src/main/resources/application.properties`)

- `simulator.enabled=false` turns the sensor simulator off.
- `simulator.interval-ms=4000` sets how often the simulator runs.
- `auth.allowed-domains=student.pwr.edu.pl` lists the e-mail domains that can sign in (comma-separated).

## Next steps

- Real spaces and photos: edit `DemoDataSeeder` (fill in `photoUrl`; until then the app shows a placeholder for each space type).
- Real sign-in: a magic link sent to the student's e-mail, or the university's SSO.
- Nice to have: booking group rooms in 1-hour slots, and sorting by distance.
