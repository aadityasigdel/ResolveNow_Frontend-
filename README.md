# ResolveNow Frontend

ResolveNow is a civic complaint platform where citizens submit local issues, organizations manage assigned complaints, and administrators moderate activity and verify organizations.

## Highlights

- Authenticated citizen, organization, and administrator experiences.
- Complaint feed with location-aware results and no fabricated distances.
- Complaint lifecycle, voting, reviews, notifications, and real-time chat.
- Organization verification with document submission and admin review.
- Moderation queue with flagged-post counts and user-level moderation history.
- Responsive admin dashboards with accessible confirmation dialogs.

## Stack

React, Vite, JavaScript, Tailwind CSS, Redux Toolkit, React Router, Socket.IO client, and Google Maps integration.

The backend lives in [`../ResolveNowBackend`](../ResolveNowBackend) and uses Node.js, Express, PostgreSQL, Redis, Socket.IO, JWT refresh-token rotation, Cloudinary, and OpenAPI.

## Local setup

```bash
npm install
copy .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` in `.env` to the running backend API. Never commit `.env` or real credentials.

## Quality checks

```bash
npm run lint
npm run build
npm test
```

## Documentation

- [`DESIGN_SPEC_VALIDATION.md`](DESIGN_SPEC_VALIDATION.md)
- [`BVI_BROWSER_TESTING.md`](BVI_BROWSER_TESTING.md)
- [`../ResolveNowBackend/PROJECT_PORTFOLIO.md`](../ResolveNowBackend/PROJECT_PORTFOLIO.md)
- [`../ResolveNowBackend/docs/ARCHITECTURE.md`](../ResolveNowBackend/docs/ARCHITECTURE.md)
- [`../ResolveNowBackend/docs/SECURITY.md`](../ResolveNowBackend/docs/SECURITY.md)
- [`../ResolveNowBackend/docs/PERFORMANCE.md`](../ResolveNowBackend/docs/PERFORMANCE.md)
