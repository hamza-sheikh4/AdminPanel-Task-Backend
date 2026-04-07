'use strict'

/*
|--------------------------------------------------------------------------
| StripeService  (Trait)
|--------------------------------------------------------------------------
| Pure Stripe utility — no Express, no Mongoose.
| All resource-specific controllers (ClubBillingController,
| AthleteBillingController, …) call into this trait so Stripe SDK
| logic is never duplicated.
|
| Price IDs are namespaced by resource in PRICE_IDS so adding a new
| subscribable resource is a matter of adding a new key block and the
| corresponding env vars.
|
| Env vars required:
|   STRIPE_SECRET_KEY
|   STRIPE_WEBHOOK_SECRET
|   APP_URL
|
|   Club prices:
|     STRIPE_PRICE_STARTER_MONTHLY / _ANNUAL
|     STRIPE_PRICE_CLUB_MONTHLY    / _ANNUAL
|     STRIPE_PRICE_PROGRAM_MONTHLY / _ANNUAL
|     STRIPE_PRICE_ELITE_MONTHLY   / _ANNUAL
|
|   Athlete prices (future):
|     STRIPE_PRICE_ATHLETE_BASIC_MONTHLY / _ANNUAL
|     STRIPE_PRICE_ATHLETE_PRO_MONTHLY   / _ANNUAL
|
*/

// ── Price ID registry ─────────────────────────────────────────────────────────

const PRICE_IDS = {
  club: {
    starter_monthly: () => process.env.STRIPE_PRICE_STARTER_MONTHLY,
    starter_annual:  () => process.env.STRIPE_PRICE_STARTER_ANNUAL,
    club_monthly:    () => process.env.STRIPE_PRICE_CLUB_MONTHLY,
    club_annual:     () => process.env.STRIPE_PRICE_CLUB_ANNUAL,
    program_monthly: () => process.env.STRIPE_PRICE_PROGRAM_MONTHLY,
    program_annual:  () => process.env.STRIPE_PRICE_PROGRAM_ANNUAL,
    elite_monthly:   () => process.env.STRIPE_PRICE_ELITE_MONTHLY,
    elite_annual:    () => process.env.STRIPE_PRICE_ELITE_ANNUAL,
  },

  // ── Athlete (future) ───────────────────────────────────────────────────────
  athlete: {
    // basic_monthly: () => process.env.STRIPE_PRICE_ATHLETE_BASIC_MONTHLY,
    // basic_annual:  () => process.env.STRIPE_PRICE_ATHLETE_BASIC_ANNUAL,
    // pro_monthly:   () => process.env.STRIPE_PRICE_ATHLETE_PRO_MONTHLY,
    // pro_annual:    () => process.env.STRIPE_PRICE_ATHLETE_PRO_ANNUAL,
  },
};

// ── Service ───────────────────────────────────────────────────────────────────

const o = {};

/*
| Returns a configured Stripe SDK instance.
*/
o.sdk = function () {
  return require('stripe')(process.env.STRIPE_SECRET_KEY);
};

/*
| Returns base app URL from env (used in success/cancel redirect URLs).
*/
o.baseUrl = function () {
  return process.env.APP_URL || 'http://localhost:3000';
};

/*
| Look up a Stripe Price ID by resource, plan, and billing period.
| Throws if the price is not configured so callers get a clear error.
|
| getPriceId('club', 'starter', 'monthly') → process.env.STRIPE_PRICE_STARTER_MONTHLY
*/
o.getPriceId = function (resource, plan, billing) {
  const key    = `${plan}_${billing}`;
  const priceId = PRICE_IDS[resource]?.[key]?.();
  if (!priceId) {
    throw new Error(
      `Stripe price not configured for resource="${resource}" plan="${plan}" billing="${billing}". ` +
      `Check your STRIPE_PRICE_* env vars.`
    );
  }
  return priceId;
};

/*
| Create or reuse a Stripe Customer.
|
| opts:
|   existingCustomerId  — if set, returned immediately (no API call)
|   name                — customer display name
|   email               — customer email
|   metadata            — arbitrary key/value attached to the customer
|
| Returns the customer ID string.
*/
o.getOrCreateCustomer = async function (opts = {}) {
  if (opts.existingCustomerId) return opts.existingCustomerId;

  const customer = await o.sdk().customers.create({
    name:     opts.name     || '',
    email:    opts.email    || '',
    metadata: opts.metadata || {},
  });

  return customer.id;
};

/*
| Create a Stripe Checkout Session.
|
| opts:
|   customerId     — Stripe customer ID (use instead of customerEmail if known)
|   customerEmail  — fallback when no customer exists yet
|   priceId        — Stripe Price ID
|   trialDays      — free trial length (default 14)
|   metadata       — attached to both the session and subscription_data
|                    Must include { resource, ... } for webhook dispatch.
|   successUrl     — redirect on success
|   cancelUrl      — redirect on cancel
|
| Returns the full Stripe CheckoutSession object.
*/
o.createCheckoutSession = async function (opts = {}) {
  const {
    customerId,
    customerEmail,
    priceId,
    trialDays = 14,
    metadata  = {},
    successUrl,
    cancelUrl,
  } = opts;

  return o.sdk().checkout.sessions.create({
    ...(customerId ? { customer: customerId } : { customer_email: customerEmail }),
    mode:       'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: {
      trial_period_days: trialDays,
      metadata,
    },
    metadata,
    success_url: successUrl,
    cancel_url:  cancelUrl,
  });
};

/*
| Create a Stripe Billing Portal Session.
|
| opts:
|   customerId  — Stripe customer ID (required)
|   returnUrl   — where to send the user after they leave the portal
|
| Returns the full Stripe BillingPortalSession object.
*/
o.createPortalSession = async function (opts = {}) {
  return o.sdk().billingPortal.sessions.create({
    customer:   opts.customerId,
    return_url: opts.returnUrl,
  });
};

/*
| Verify a Stripe webhook signature and return the event.
| Throws if the signature is invalid — callers should catch and 400.
*/
o.constructWebhookEvent = function (rawBody, sig) {
  return o.sdk().webhooks.constructEvent(
    rawBody,
    sig,
    process.env.STRIPE_WEBHOOK_SECRET
  );
};

module.exports = o;
