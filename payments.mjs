// Ways to pay. Each one is made with the environment variables of the server and has:
//   ready(site)                  can it be used now?
//   start(order, site, baseUrl)  → { transfer: [...] }          show these accounts, GinexaTech confirms by hand
//                                → { redirect, tracker }        page of the payment company; `tracker` is its number of this payment
//   verify(rawBody, headers)     → null                         not a genuine message
//                                → { tracker, minor, currency } this payment was made (minor = cents)
//                                → { ignore: true }             genuine, but nothing to do
//   paid(tracker)                → true / false                 ask the payment company (after the customer comes back)
//
// Keys come from environment variables, never from a file of the website. An order only becomes "paid" through
// verify(), paid() or by hand, never because the customer came back to a page.
import crypto from 'node:crypto';

const SAFEPAY = {
  sandbox: ['https://sandbox.api.getsafepay.com', 'https://sandbox.api.getsafepay.com'],
  production: ['https://api.getsafepay.com', 'https://getsafepay.com'],
};

export const providers = {
  transfer: () => ({
    ready: site => site.transfer.length > 0,
    start: (order, site) => ({ transfer: site.transfer }),
    verify: () => null,
  }),

  // Safepay Express Checkout, as in https://github.com/getsafepay/safepay-python (client.py, webhooks.py).
  safepay: env => {
    const mode = env.SAFEPAY_ENV, secret = env.SAFEPAY_SECRET_KEY, key = env.SAFEPAY_API_KEY, hook = env.SAFEPAY_WEBHOOK_SECRET;
    if (mode && !Object.hasOwn(SAFEPAY, mode)) throw new Error('SAFEPAY_ENV must be sandbox or production.');
    const [api, page] = env.SAFEPAY_TEST_SERVER ? [env.SAFEPAY_TEST_SERVER, env.SAFEPAY_TEST_SERVER] : SAFEPAY[mode] ?? [];
    async function ask(method, path, data) {
      const r = await fetch(api + path, { method, signal: AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-SFPY-MERCHANT-SECRET': secret }, body: data && JSON.stringify(data) });
      const b = await r.json().catch(() => null);
      if (!r.ok || b?.data === undefined) throw new Error(`Safepay ${method} ${path}: HTTP ${r.status} ${(b?.status?.errors ?? []).join('; ')}`);
      return b.data;
    }
    const sign = v => crypto.createHmac('sha512', hook).update(v).digest('hex');
    const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
    return {
      test: mode !== 'production',
      ready: () => !!(mode && secret && key && hook),
      async start(order, site, base) {
        const s = await ask('POST', '/order/payments/v3/', { merchant_api_key: key, intent: 'CYBERSOURCE', mode: 'payment', entry_mode: 'raw', currency: order.charge.currency, amount: order.charge.minor, include_fees: false, metadata: { order_id: order.number } });
        const tracker = s.tracker?.token, tbt = await ask('POST', '/client/passport/v1/token');
        if (typeof tracker !== 'string' || typeof tbt !== 'string') throw new Error('Safepay: unexpected answer.');
        // The secret link of the order is not given to Safepay; order.js remembers it while the customer is away.
        const q = new URLSearchParams({ tbt, tracker, environment: mode, source: 'hosted', redirect_url: `${base}/order/`, cancel_url: `${base}/order/`, order_id: order.number });
        return { redirect: `${page}/embedded/?${q}`, tracker };
      },
      verify(raw, headers) {
        const given = String(headers['x-sfpy-signature'] ?? '').trim().toLowerCase();
        if (!hook || !given) return null;
        let e; try { e = JSON.parse(raw); } catch { return null; }
        if (!same(sign(raw), given) && !same(sign(JSON.stringify(e)), given)) return null;
        const d = e?.data;
        return e?.type === 'payment.succeeded' && d?.state === 'TRACKER_ENDED' ? { tracker: String(d.tracker), minor: Number(d.amount), currency: String(d.currency) } : { ignore: true };
      },
      paid: async tracker => (await ask('GET', '/reporter/api/v1/payments/' + encodeURIComponent(tracker))).tracker?.state === 'TRACKER_ENDED',
    };
  },
};
