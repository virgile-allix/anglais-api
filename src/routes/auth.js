const { Router } = require('express')
const { verifyAuth } = require('../middleware/auth')

const router = Router()

/**
 * GET /auth/me
 * Retourne les infos de l'utilisateur authentifié.
 */
router.get('/me', verifyAuth, (req, res) => {
  res.json({
    uid: req.user.uid,
    email: req.user.email,
    name: req.user.name || null,
  })
})

/**
 * POST /auth/profile
 * Placeholder pour mettre à jour le profil utilisateur.
 */
router.post('/profile', verifyAuth, (req, res) => {
  // TODO: sauvegarder dans Firestore
  res.json({ message: 'Profil mis à jour (placeholder)' })
})

module.exports = router
