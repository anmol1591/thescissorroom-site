# The Scissor Room

Next.js site for The Scissor Room, a beauty salon in Zirakpur.

Business name, address, hours, phone, and listing photos come from the public Google listing. The client section shows written reviews and a Google Maps review video. The site does not fetch live Google ratings or review counts. Salon services follow the salon services catalog. The catalog PDF is served at `/catalog/salon-services-catalog.pdf`. Prices are not shown on the site.

```bash
rm -rf .next
npm install
npm run dev
```

`npm run dev` starts Next.js without Turbopack. Delete `.next` before starting if the last run used Turbopack. A leftover Turbopack cache can show `Cannot find module './chunks/ssr/[turbopack]_runtime.js'`.

Newsletter subscribers are stored in Postgres when `DATABASE_URL` is set, and in a local `.pglite` database during development. Each subscriber gets an unsubscribe link at `/unsubscribe/<token>`. Opening that page does not change the subscription. The visitor must confirm on the page. Set `SITE_URL` to the public site origin so welcome and newsletter mail use that origin for unsubscribe links. A new subscribe also sends a welcome email when `SMTP_USER` and `SMTP_PASS` are set. If that address was already subscribed, the welcome email is not sent again. Subscribe still succeeds if mail is not configured or the welcome email fails.

The salon can compose a designed newsletter at `/newsletter`. Enter the same `CHAT_INBOX_KEY` used for `/chat-inbox`. The page takes a subject, headline, message, and an optional image, and shows a preview before sending. The sent email uses the salon look, with HTML and a plain-text fallback, salon photos, centered message text, a link back to the site, and each subscriber’s unsubscribe link. The send page and API reject a missing or wrong key. If SMTP is not configured, the send page says mail is not configured. Subscriber emails are not shown on the public site.

Chat messages are saved in the same database and can be read at `/chat-inbox`. Automatic chat replies are sent only from 10:30 AM to 7:30 PM India time. Set `CHAT_INBOX_KEY` before publishing, then open `/chat-inbox` and enter that key. The newsletter send page uses the same key. A visitor chat is readable only with the conversation id and the guest token stored in that browser. Clear chat on a finished conversation deletes it from the inbox and from the visitor chat window. Booking, subscribe, and chat requests are rate limited.

Booking requests are saved in the same database and emailed to `thescissorroom@gmail.com` and `swamiritika14@gmail.com`. Booking times run from 10:30 AM to 7:30 PM. Each time slot holds at most 3 bookings that are confirmed or done. A full slot is disabled, and hovering it says the time slot is not available. The server rejects a fourth booking for that slot. Times that have already passed today in India time are also disabled, and the server rejects those bookings. The same time on a later date stays available. Staff can read bookings at `/bookings` with the same `CHAT_INBOX_KEY` used for `/chat-inbox`. Enter the key on the page; it is sent in a request header, not in the page URL. Cancel and Done are separate actions. Cancelling a booking frees that place in the slot, so a slot that had 3 bookings becomes available again. Marking a booking done closes it after the client visits. A done booking stays closed and still holds its place in the slot, because that visit already happened. The customer confirmation is sent from `The Scissor Room <thescissorroom@gmail.com>` and marked no-reply, with the service, date, time, salon address, and Google Maps link. Sending still uses the current SMTP path: set `SMTP_USER` and `SMTP_PASS` to a Gmail address and a Gmail app password. `SMTP_HOST` defaults to `smtp.gmail.com` and `SMTP_PORT` defaults to `465`.
