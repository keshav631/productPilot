const { getFirebaseAuth } = require('../config/firebase')
const User = require('../models/User')

async function verifyAuth(req, res) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized' })
    }

    const idToken = authHeader.split('Bearer ')[1]
    const decodedToken = await getFirebaseAuth().verifyIdToken(idToken)

    let user = await User.findOne({ firebaseUid: decodedToken.uid })

    if (!user) {
      user = await User.create({
        firebaseUid: decodedToken.uid,
        name: req.body?.name || decodedToken.name || decodedToken.email?.split('@')[0] || 'User',
        email: decodedToken.email,
        photoURL: decodedToken.picture || null,
      })
    }

    return res.json({ user })
  } catch (error) {
    console.error('Auth verify error:', error.message)
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

async function getMe(req, res) {
  return res.json({ user: req.user })
}

module.exports = { verifyAuth, getMe }
