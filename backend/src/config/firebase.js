const fs = require('fs')
const path = require('path')
const { initializeApp, getApps, cert } = require('firebase-admin/app')
const { getAuth } = require('firebase-admin/auth')

function getCredential() {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH
    || path.join(__dirname, '../../serviceAccountKey.json')

  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'))
    return cert(serviceAccount)
  }

  const projectId = process.env.FIREBASE_PROJECT_ID
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
  let privateKey = process.env.FIREBASE_PRIVATE_KEY

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'Missing Firebase Admin credentials. Add backend/serviceAccountKey.json or set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.'
    )
  }

  privateKey = privateKey.replace(/\\n/g, '\n')

  return cert({
    projectId,
    clientEmail,
    privateKey,
  })
}

function initializeFirebaseAdmin() {
  if (getApps().length) {
    return getAuth()
  }

  initializeApp({
    credential: getCredential(),
  })

  return getAuth()
}

function getFirebaseAuth() {
  return getAuth()
}

module.exports = { initializeFirebaseAdmin, getFirebaseAuth }
