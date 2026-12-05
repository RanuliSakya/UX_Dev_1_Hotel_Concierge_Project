# Ambara Retreat — Digital Concierge

A mobile-first guest web app for **Ambara Retreat**, a (fictional) boutique hotel in Ella, Sri Lanka.
Built for the *UX Development 1* assignment as a junior UX developer at Three Sixty Nine.

Guests use it on the in-room tablet, their phone or a laptop to order room service, read hotel
information, book offers and tours, send feedback, get emergency help and chat with reception,
without needing to call the front desk.

**Live site:** https://ranulisakya.github.io/UX-Development-1_Hotel-Conceirge-Project/

## Features

| Page | What guests can do |
|---|---|
| `index.html` Home | Time-of-day greeting, Ella clock, quick-action tiles, live open/closed status of facilities, recent requests, featured offer |
| `room-service.html` | Tabbed menu, quantity controls, saved cart, checkout form (ASAP or scheduled), housekeeping requests, order history with simulated status |
| `facilities.html` | Collapsible sections for the restaurant (with menu tabs), spa, pool and gym timetable, other facilities |
| `offers.html` | Filter offers by Spa, Dining or Events; book an offer in a modal form |
| `tours.html` | Five Ella tours; "Enquire or book" pre-fills the form; live price estimate; book or ask a question |
| `feedback.html` | Feedback, special request or complaint, star rating, character counter, tailored confirmation |
| `help.html` | "Send staff to my room" alert, front desk, Sri Lankan emergency numbers as tap-to-call links, safety info |
| Every page | Simulated live chat with reception, dark mode, larger-text setting, bottom tab bar on mobile |

## Tech and structure

Plain **HTML, CSS and JavaScript**: no frameworks or build step.

```
├── index.html, room-service.html, facilities.html, offers.html,
│   tours.html, feedback.html, help.html
├── css/
│   └── style.css        Design tokens, components, page sections, breakpoints
├── js/
│   ├── app.js           Shared: storage, settings, toast, form validation, live chat
│   ├── tabs.js          Accessible tabs (arrow-key navigation)
│   ├── home.js          Greeting, Ella clock, facility status
│   ├── room-service.js  Menu data, cart, checkout, housekeeping, order history
│   ├── offers.js        Filters and booking dialog
│   ├── tours.js         Tour pre-select, price estimate, booking form
│   ├── feedback.js      Feedback form
│   └── help.js          Staff alert dialog
└── assets/
    └── favicon.svg
```

- **Mobile-first CSS**: base styles target phones; `min-width` media queries at 600px and 960px add tablet and laptop layouts.
- **localStorage** keeps the cart, orders, chat history, room number and display settings between visits (wrapped in `try/catch` so the site still works if storage is blocked).
- Booking, ordering and chat are **simulated**: nothing is sent to a server.

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, skip link
- Every form field has a visible `<label>`; errors appear beside the field, are linked with `aria-describedby`, and focus moves to the first problem
- Tabs follow the WAI-ARIA pattern; accordions use native `<details>`; modals use native `<dialog>`
- Visible focus outlines, 44px+ touch targets, colour contrast checked against WCAG AA
- `aria-live` regions for cart updates, chat messages and confirmations
- Dark mode and larger text, and `prefers-reduced-motion` is respected

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Credits

Design and development by Ranuli Sakya. Fonts: Marcellus and Instrument Sans (Google Fonts).
Hotel, staff, prices and offers are fictional. Emergency numbers are real Sri Lankan services.
