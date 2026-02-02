const { Router } = require('express')

const router = Router()

// ── Produits placeholder (à remplacer par Firestore) ──
const PRODUCTS = [
  { id: '1', name: 'Produit Alpha', price: 4999, description: 'Description produit alpha', image: '' },
  { id: '2', name: 'Produit Beta', price: 7999, description: 'Description produit beta', image: '' },
  { id: '3', name: 'Produit Gamma', price: 12999, description: 'Description produit gamma', image: '' },
  { id: '4', name: 'Produit Delta', price: 19999, description: 'Description produit delta', image: '' },
  { id: '5', name: 'Produit Epsilon', price: 5999, description: 'Description produit epsilon', image: '' },
  { id: '6', name: 'Produit Zeta', price: 8999, description: 'Description produit zeta', image: '' },
]

/**
 * GET /products
 * Liste tous les produits.
 */
router.get('/', (_req, res) => {
  res.json(PRODUCTS)
})

/**
 * GET /products/:id
 * Détail d'un produit.
 */
router.get('/:id', (req, res) => {
  const product = PRODUCTS.find((p) => p.id === req.params.id)
  if (!product) {
    return res.status(404).json({ error: 'Produit non trouvé' })
  }
  res.json(product)
})

module.exports = router
