const admin = require('firebase-admin')

// ── Initialiser Firebase Admin (une seule fois) ──
if (!admin.apps.length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : null

  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    })
  } else {
    // En dev sans clé de service, init sans credential
    admin.initializeApp({ projectId: 'anglais-c44b7' })
    console.warn('⚠️  Firebase Admin initialisé sans credential (dev mode)')
  }
}

/**
 * Middleware : vérifie le token Firebase dans le header Authorization.
 * Ajoute req.user avec les infos décodées.
 */
async function verifyAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant' })
  }

  const token = header.split('Bearer ')[1]
  try {
    const decoded = await admin.auth().verifyIdToken(token)
    req.user = decoded
    next()
  } catch {
    return res.status(401).json({ error: 'Token invalide' })
  }
}

module.exports = { admin, verifyAuth }
