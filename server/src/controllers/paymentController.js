const Stripe = require('stripe');
const { getReceiptById, setStripeSession, updatePaymentStatus } = require('../models/receiptModel');

async function createCheckoutSession(req, res, next) {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { receiptId } = req.params;
    const userId = req.user.userId;

    const receipt = await getReceiptById(receiptId, userId);
    if (!receipt) return res.status(404).json({ error: 'Receipt not found' });
    if (receipt.payment_status === 'paid') {
      return res.status(400).json({ error: 'Receipt already paid' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: receipt.currency.toLowerCase(),
            product_data: {
              name: receipt.task_title,
              description: `Receipt ${receipt.receipt_number}`,
            },
            unit_amount: Math.round(Number(receipt.amount) * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        receiptId: receipt.id,
        userId,
      },
      success_url: `${process.env.CLIENT_URL}/receipts/${receipt.id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/receipts/${receipt.id}`,
    });

    await setStripeSession(receipt.id, session.id);

    res.json({ checkoutUrl: session.url });
  } catch (err) {
    next(err);
  }
}

async function handleWebhook(req, res) {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const receiptId = session.metadata?.receiptId;

    if (receiptId) {
      try {
        await updatePaymentStatus(receiptId);
      } catch (err) {
        console.error('[Webhook] Failed to update payment status:', err.message);
        // Still return 200 — Stripe must not retry for application-level errors
      }
    }
  }

  res.json({ received: true });
}

module.exports = { createCheckoutSession, handleWebhook };
