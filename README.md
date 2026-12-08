# Shafaq Iqbal Psychologist

Run `npm install` and `npm run dev -- --port 3002`. Open http://localhost:3002/services.

The Next.js application retains the original Framer motion, parallax, page transitions, hover variants, and responsive component styles. Content is customized through the original compiled components and server rendering.

## Email setup

`.env` is local and ignored by Git. `.env.example` documents the settings.

The recipient is `EMAIL_TO=shafaq97@gmail.com`. Add the SMTP account's app password to `SMTP_PASS` in `.env`, then restart the development server. For Gmail, use an app password supported by the sender account. The form reports success only after SMTP accepts the recipient. Failed delivery keeps entered details and offers WhatsApp contact. Sender credentials stay on the server.

The server applies a minimum 60 second cooldown per sender email. The browser shares its cooldown across tabs. A trusted proxy can additionally provide an IP limit by setting `TRUST_PROXY=true`. File locks in `.data/email-limits` prevent concurrent duplicate sends on a single shared filesystem. Multi-instance deployments need shared rate limit storage.

Booking enquiries go to the configured recipient, with the visitor as Reply-To. Submissions are not saved as clinical records. Sending a message does not confirm an appointment.

## Pricing and content

Edit `data/pricing.json` to change service names, rates, units, descriptions, features, discount, and yearly units. Six services use the original animated pricing card. Yearly totals are `round(price × 52 × 0.8)`. WhatsApp links include the chosen service, billing mode, price, and yearly basis.

Edit `data/faqs.json` to change the four additional FAQs. The original accordion animation is retained. Contact details come from environment settings through `lib/site-config.js`.

The newsletter signup is replaced with a reflective footer introduction, practice address, hours, email, and WhatsApp. Template promotions, creator credits, and the Framer badge are removed from the rendered experience.

## Commands

- `npm run build`: bundle the toast client and build Next.js.
- `npm run test:email`: test successful delivery, failure, recipient routing, retries, cooldown, and concurrent requests without sending an external email.
- `npm run test:pricing`: verify all prices and WhatsApp enquiries in both billing modes.
- `npm run check:links`: check all local page links.
- `npm run sync-assets`: refresh downloaded assets and reapply content customization.

Original assets are in `public/assets`, mirrored pages in `mirror`, the toast and form client in `client/site.jsx`, and email handling in `app/api/forms/route.js` and `lib/mail.js`.
