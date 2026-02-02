require('dotenv').config()

const express = require('express')
const cors = require('cors')

const authRoutes = require('../src/routes/auth')
const productsRoutes = require('../src/routes/products')
const stripeRoutes = require('../src/routes/stripe')

const app = express()

// ── CORS ──
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
)

app.use(express.json())

// ── Routes ──
app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'Premium Store API' })
})

app.use('/auth', authRoutes)
app.use('/products', productsRoutes)
app.use('/stripe', stripeRoutes)

// ── 404 fallback ──
app.use((_req, res) => {
  res.status(404).json({ error: 'Route non trouvée' })
})

// ── Dev local (ignoré par Vercel) ──
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3001
  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`)
  })
}

// Export pour Vercel Serverless
module.exports = app
