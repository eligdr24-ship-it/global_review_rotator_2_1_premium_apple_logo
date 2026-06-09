# Global Review Rotator 2.1 — Premium Apple Style

Included:

- Apple-style glass dashboard
- Logo-only header, app name removed from the page
- Bubble/rounded button font
- Purple gradient Copy Text button
- Shared server progress
- Excel upload from admin
- Daily done counter for today + 2 days back
- Submitted link + content history for today + 2 days back

## Local test

```bash
ADMIN_PASSWORD=admin123 PORT=3000 node server.js
```

Open:

- User page: `http://localhost:3000`
- Admin page: `http://localhost:3000/admin`

## Deploy on Render

Use Web Service, not Static Site.

Build Command:

```bash
npm install
```

Start Command:

```bash
npm start
```

Environment variable:

```bash
ADMIN_PASSWORD=your-secret-password
```

## Excel format

Use two sheets:

- `Links` — column A contains links
- `Texts` — column A contains text suggestions
