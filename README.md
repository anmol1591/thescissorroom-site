# The Scissor Room

Next.js site for The Scissor Room, a beauty salon in Zirakpur.

Business name, address, hours, phone, and listing photos come from the public Google listing. The hero and client reviews read the current Google rating and review count from the Places API when `GOOGLE_PLACES_API_KEY` is set. If the key is missing or the request fails, the site keeps the fallback values 4.7 and 238. Do not commit the API key. Salon services follow the salon services catalog. The catalog PDF is served at `/catalog/salon-services-catalog.pdf`. Prices are not shown on the site.

```bash
rm -rf .next
npm install
npm run dev
```

`npm run dev` starts Next.js without Turbopack. Delete `.next` before starting if the last run used Turbopack. A leftover Turbopack cache can show `Cannot find module './chunks/ssr/[turbopack]_runtime.js'`.

Newsletter subscribers are stored in Postgres when `DATABASE_URL` is set, and in a local `.pglite` database during development. Each subscriber gets an unsubscribe link at `/unsubscribe/<token>`. A new subscribe also sends a welcome email when `SMTP_USER` and `SMTP_PASS` are set. If that address was already subscribed, the welcome email is not sent again. Subscribe still succeeds if mail is not configured or the welcome email fails.

The salon can compose a designed newsletter at `/newsletter`. Open it with the same `CHAT_INBOX_KEY` used for `/chat-inbox`, for example `/newsletter?key=...`. The page takes a subject, headline, message, and an optional image, and shows a preview before sending. The sent email uses the salon look, with HTML and a plain-text fallback, salon photos, centered message text, a link back to the site, and each subscriber’s unsubscribe link. The send page and API reject a missing or wrong key. If SMTP is not configured, the send page says mail is not configured. Subscriber emails are not shown on the public site.

Chat messages are saved in the same database and can be read at `/chat-inbox`. Automatic chat replies are sent only from 9 AM to 8 PM India time. Set `CHAT_INBOX_KEY` before publishing, then open `/chat-inbox` with that key. The newsletter send page uses the same key. Clear chat on a finished conversation deletes it from the inbox and from the visitor chat window.

Booking requests are saved in the same database and emailed to `thescissorroom@gmail.com` and `swamiritika14@gmail.com`. The customer confirmation is sent from `The Scissor Room <thescissorroom@gmail.com>` and marked no-reply, with the service, date, time, salon address, and Google Maps link. Sending still uses the current SMTP path: set `SMTP_USER` and `SMTP_PASS` to a Gmail address and a Gmail app password. `SMTP_HOST` defaults to `smtp.gmail.com` and `SMTP_PORT` defaults to `465`.
