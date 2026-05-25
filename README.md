# Hyundai Storefront

## Service bookings

Service requests are sent to a Node backend that stores them in SQLite and emails them through Gmail.

## Test drive requests

The home-page test drive form also saves leads into SQLite through `POST /api/test-drive-requests`.

## Setup

1. Install dependencies.
2. Add your Gmail credentials to `.env`.
3. Start the app with `npm run dev`.

### Environment

```bash
VITE_API_BASE_URL=http://localhost:3001
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=your-gmail-app-password
SERVICE_NOTIFY_TO=your@gmail.com
SERVICE_DB_PATH=./data/service-bookings.db
SERVICE_PORT=3001
```

### Database

Bookings are stored in `data/service-bookings.db`. You can also view them at `GET /api/service-bookings`.
Test-drive requests are stored in the same database and can be viewed at `GET /api/test-drive-requests`.

### Gmail

Use a Google app password for the Gmail account that sends the notifications.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
