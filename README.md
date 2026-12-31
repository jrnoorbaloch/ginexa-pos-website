# Website of Ginexa POS

Pages, help and ordering. Plain Node.js (24 or newer), no packages to install.

```
site.json       prices, contact, accounts for payment, installer – change this file
src/pages       the pages (HTML)            src/docs   the help (Markdown, one file per page)
build.mjs       makes dist/, checks every link, and lists what is still empty in site.json
server.mjs      serves dist/, takes orders and messages, page for GinexaTech at /admin/
payments.mjs    ways to pay; a payment company is added here
tools3d/        models of the 3D pictures and the script that renders them
```

```
node build.mjs          after every change in site.json or src/
node --test             tests of ordering, licence keys and files
node server.mjs         http://127.0.0.1:8080/
```

## Fill in site.json

* `currency`: `USD`. `plans[].key: false` = a plan without licence key (ERPNext): active as soon as it is paid.
* `plans[].price`: whole numbers for a `month` and for a `year`. `null` shows "Ask us" and no order button.
* `transfer`: accounts the customer pays to, `{ "name": "Bank or wallet", "title": "Name on the account", "number": "…" }`.
* `contact`: only what is filled in is shown.
* `refundDays`: number of days; `null` leaves the page out. Payment companies usually ask for this page.
* `url`: `https://…` without `/` at the end; needed for Google.
* `installer`: name, version, size and SHA-256 of the installer. `url`: only for the preview. Change all for a new version.

## An order

1. The customer orders, pays and types the transaction number, and gives the code of the PC.
2. `/admin/`: look into the account yourself, then *The money has arrived*.
3. Make the key with `tools\LicenseMaker` on your own PC with the last day that is shown there (a month or a year;
   days left from an older key of the same PC are added), paste it there. The website checks that it
   is genuine and for this PC. The customer sees it on the page of the order.

The website sends no emails: look at `/admin/` every day, or write to the customer yourself.
**`license\private.pem` never goes on the web server.** The website needs only the public half, which is in `server.mjs`.

## Put it online

Any Linux or Windows server with Node.js. The settings are at the top of `server.mjs`. Needed: `ADMIN_PASSWORD` (12
characters or more; not the admin password of the POS), `DATA_DIR` (orders; back it up), `DOWNLOAD_DIR` (the installer),
and nginx or Caddy with https in front together with `TRUST_PROXY=1`.

## Preview on GitHub Pages

`node build.mjs --preview ginexa-pos-website` makes `dist-preview/`: the pages and the help for
https://jrnoorbaloch.github.io/ginexa-pos-website/, without orders and messages, and hidden from search engines.
It is the branch `gh-pages` of the repository; `main` holds these files. The installer for the preview
is in the branch `downloads`; `installer.url` in site.json points to it.

## Safepay (the payment company)

1. Open a sandbox account at Safepay and later a live one; ask for the ways to pay you need (foreign cards in USD, Pakistani
   cards, Raast, wallets).
2. In its dashboard, *Developers › Endpoints*: add `https://<website>/api/payment` with `payment.succeeded` (version 2.0.0).
3. Start the server with `PAYMENT=safepay`, `SAFEPAY_ENV=sandbox` (later `production`), `SAFEPAY_API_KEY` (`sec_…`),
   `SAFEPAY_SECRET_KEY` and `SAFEPAY_WEBHOOK_SECRET` (shared secret of the endpoint). Never write them into a file here.
4. Pay an order with a test card of Safepay before you go live. **In the sandbox orders become "paid" without real money.**

`"pkrRate"` in site.json is the number of rupees for one dollar. With it the customer can also pay in rupees; `null` = only
dollars. The rate is yours to keep up to date. An order whose money does not fit goes to "Check the payment" in `/admin/`.
`payments.mjs` describes how to add another company; `PAYMENT=transfer` shows the accounts in `transfer` instead.

## Movement and 3D pictures

`src/js/motion.js` has all animation: GSAP 3.15 with ScrollTrigger and ScrollSmoother, in `src/js/gsap` (free of charge under
https://gsap.com/standard-license; keep the notice at the top of the files). Phones keep their own scrolling. Visitors who
switched on "reduce motion" get the same pages without movement; the help pages have none.

The pictures in `src/img/3d` are rendered from `tools3d/scenes.js` with the real screenshots in `src/img`. After a new
screenshot: `npm i three` in any other folder, then `node tools3d/render.mjs <that folder>` (needs Microsoft Edge).
