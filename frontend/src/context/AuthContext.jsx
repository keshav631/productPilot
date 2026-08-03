import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../firebase/firebase'
import { fetchCurrentUser, verifyToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [firebaseUser, setFirebaseUser] = useState(null)
  const [loading, setLoading] = useState(true)

  async function syncUser(user, profile = {}) {
    if (!user) {
      setFirebaseUser(null)
      setCurrentUser(null)
      return null
    }

    const idToken = await user.getIdToken()
    const syncedUser = await verifyToken(idToken, profile)
    setFirebaseUser(user)
    setCurrentUser(syncedUser)
    return syncedUser
  }

  async function signup(name, email, password) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(credential.user, { displayName: name })
    await credential.user.getIdToken(true)
    return syncUser(credential.user, { name })
  }

  async function login(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    return syncUser(credential.user)
  }

  async function googleLogin() {
    const credential = await signInWithPopup(auth, googleProvider)
    return syncUser(credential.user)
  }

  async function logout() {
    await signOut(auth)
    setFirebaseUser(null)
    setCurrentUser(null)
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          const idToken = await user.getIdToken()
          const profile = await fetchCurrentUser(idToken).catch(() => verifyToken(idToken))
          setFirebaseUser(user)
          setCurrentUser(profile)
        } else {
          setFirebaseUser(null)
          setCurrentUser(null)
        }
      } catch (error) {
        console.error('Auth persistence failed:', error)
        setFirebaseUser(null)
        setCurrentUser(null)
      } finally {
        setLoading(false)
      }
    })

    return unsubscribe
  }, [])

  const value = {
    currentUser,
    firebaseUser,
    loading,
    signup,
    login,
    googleLogin,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
