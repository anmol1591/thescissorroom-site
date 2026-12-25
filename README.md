# The Scissor Room

Next.js site for The Scissor Room, a beauty salon in Zirakpur.

Business name, address, hours, phone, rating, and listing photos come from the public Google listing. Prices are not published yet.

```bash
rm -rf .next
npm install
npm run dev
```

`npm run dev` starts Next.js without Turbopack. Delete `.next` before starting if the last run used Turbopack. A leftover Turbopack cache can show `Cannot find module './chunks/ssr/[turbopack]_runtime.js'`.

Newsletter subscribers are stored in Postgres when `DATABASE_URL` is set, and in a local `.pglite` database during development. Each subscriber gets an unsubscribe link at `/unsubscribe/<token>`.

Chat messages are saved in the same database and can be read at `/chat-inbox`. Automatic chat replies are sent only from 9 AM to 8 PM India time. Set `CHAT_INBOX_KEY` before publishing, then open `/chat-inbox` with that key. Clear chat on a finished conversation deletes it from the inbox and from the visitor chat window.

Booking requests are saved in the same database and emailed to `thescissorroom@gmail.com` and `swamiritika14@gmail.com`. The customer confirmation is sent from `The Scissor Room <thescissorroom@gmail.com>` and marked no-reply, with the service, date, time, salon address, and Google Maps link. Sending still uses the current SMTP path: set `SMTP_USER` and `SMTP_PASS` to a Gmail address and a Gmail app password. `SMTP_HOST` defaults to `smtp.gmail.com` and `SMTP_PORT` defaults to `465`.
