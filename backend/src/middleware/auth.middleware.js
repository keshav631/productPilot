const { getFirebaseAuth } = require('../config/firebase')
const User = require('../models/User')

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized' })
    }

    const idToken = authHeader.split('Bearer ')[1]
    const decodedToken = await getFirebaseAuth().verifyIdToken(idToken)

    const user = await User.findOne({ firebaseUid: decodedToken.uid })

    if (!user) {
      return res.status(401).json({ message: 'User not found' })
    }

    req.user = user
    req.firebaseUser = decodedToken
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

module.exports = { authMiddleware }
