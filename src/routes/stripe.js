const express = require('express')
const { Router } = express
const { verifyAuth } = require('../middleware/auth')

const router = Router()

// ── Initialisation Stripe ──
let stripe = null
if (process.env.STRIPE_SECRET_KEY) {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
}

/**
 * POST /stripe/create-checkout
 * Crée une session Stripe Checkout.
 * Body : { items: [{ id, name, price, quantity }] }
 */
router.post('/create-checkout', verifyAuth, async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ error: 'Stripe non configuré (ajouter STRIPE_SECRET_KEY)' })
  }

  try {
    const { items } = req.body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Panier vide' })
    }

    const line_items = items.map((item) => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: item.name,
        },
        unit_amount: Math.round(item.price * 100), // Stripe attend des centimes
      },
      quantity: item.quantity,
    }))

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/account?payment=success`,
      cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/cart?payment=cancelled`,
      metadata: {
        uid: req.user.uid,
      },
    })

    res.json({ url: session.url })
  } catch (err) {
    console.error('Stripe error:', err.message)
    res.status(500).json({ error: 'Erreur lors de la création du paiement' })
  }
})

/**
 * POST /stripe/webhook
 * Webhook Stripe (pour marquer les commandes comme payées).
 * À configurer dans le dashboard Stripe.
 */
router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(503).json({ error: 'Webhook non configuré' })
  }

  const sig = req.headers['stripe-signature']
  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      // TODO: marquer la commande comme payée dans Firestore
      console.log('Payment completed for uid:', session.metadata.uid)
    }

    res.json({ received: true })
  } catch (err) {
    console.error('Webhook error:', err.message)
    res.status(400).json({ error: 'Webhook signature invalide' })
  }
})

module.exports = router
