# 🎟️ TicketHub: Movie & Event Ticket Booking with Seat Selection

A React single-page app where customers browse movies and events, pick seats on an
interactive map, pay within a timed checkout and receive a digital ticket with a QR code.
Organizers create listings and view a sales dashboard.

**Live demo:** https://ticket-booking-eight-theta.vercel.app
**Repository:** https://github.com/rutwek03-glitch/ticket-booking
**Course:** 26SC1204E Full Stack Development - Front End Frameworks (Project PS-25)

> The mock API runs on a free Render instance that sleeps when idle. The first
> request can take up to a minute. Bookings made on the live site reset when the API restarts.

## Features

- Event listings with search, type, date and price filters
- Interactive seat map with price tiers, a six-seat limit and keyboard navigation
  (arrow keys to move, Space or Enter to select)
- Conflict handling: seats booked by someone else are removed from your selection
- Timed checkout (5-minute seat hold) with validated form and simulated payment
- Digital ticket with QR code, print view and booking cancellation
- Organizer dashboard with revenue, occupancy and sales charts
- Create and delete listings (organizer and admin)
- Role-based access control

## Screenshots

| Home | Seat map |
|---|---|
| ![Home](docs/home.png) | ![Seat map](docs/seat-map.png) |

| Checkout | Organizer dashboard |
|---|---|
| ![Checkout](docs/checkout.png) | ![Dashboard](docs/dashboard.png) |

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | customer@test.com | cust123 |
| Organizer | organizer@test.com | org123 |
| Admin | admin@test.com | admin123 |

## Role-based access control

| Role | Can do |
|---|---|
| Customer | Browse events, select seats, check out, view and cancel own tickets |
| Organizer | Create and delete listings, view sales dashboard |
| Admin | Everything an organizer can do, across all organizers |

Permissions live in one place, `src/utils/permissions.js`. Routes are protected by the
`ProtectedRoute` component and UI elements are shown or hidden with the `<Can>` component.
The session is stored in localStorage so the role survives a page refresh.

> **Security note:** front-end RBAC only controls the interface. Real security requires
> server-side checks, and the demo credentials here are mock data.

## Tech stack

React 19, Vite, React Router, Axios, qrcode.react, JSON Server (mock REST API),
Vitest and Testing Library, ESLint, GitHub Actions, Vercel (front end), Render (API).

## React concepts demonstrated

- Components, props, children and composition
- `useState`, `useReducer` (seat selection), `useEffect` with cleanup (timers, fetching)
- `useRef`, `useMemo`, `useCallback`, `React.memo` and a custom `useCountdown` hook
- Context for auth and booking state
- React Router: nested routes, `useParams`, `useNavigate`, protected routes
- fetch API for reads and Axios (instance, interceptors) for POST, PUT and DELETE
- localStorage for the logged-in user
- Controlled forms with validation and accessible markup

## Getting started

```bash
git clone https://github.com/rutwek03-glitch/ticket-booking.git
cd ticket-booking
npm install
cp .env.example .env        # sets VITE_API_URL
npm run api                 # mock API on http://localhost:3001
npm run dev                 # app on http://localhost:5173
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run api` | Start JSON Server |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests |
| `npm run build` | Production build |

## CI and deployment

A GitHub Actions workflow installs dependencies, lints, tests and builds on every push
and pull request. Pushes to `master` deploy automatically to Vercel.
`VITE_API_URL` is set as an environment variable and no secrets are committed.