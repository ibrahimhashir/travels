
import { createContext, useState, useEffect } from 'react'

import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'

import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'

// eslint-disable-next-line react-refresh/only-export-components
export const SavedPropertiesContext = createContext()

export function SavedPropertiesProvider({ children }) {
  const [savedProperties, setSavedProperties] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    let unsubscribeSavedProperties = null

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (unsubscribeSavedProperties) {
        unsubscribeSavedProperties()
        unsubscribeSavedProperties = null
      }

      if (!user) {
        setSavedProperties([])
        return
      }

      const savedRef = collection(
        db,
        'users',
        user.uid,
        'savedProperties'
      )

      unsubscribeSavedProperties = onSnapshot(
        savedRef,
        (snapshot) => {
          const saved = snapshot.docs.map((savedDoc) => ({
            ...savedDoc.data(),
            savedId: savedDoc.id,
          }))

          setSavedProperties(saved)
        },
        (error) => {
          console.error('Error loading saved properties:', error)
        }
      )
    })

    return () => {
      unsubscribeAuth()

      if (unsubscribeSavedProperties) {
        unsubscribeSavedProperties()
      }
    }
  }, [])

  const toggleSave = async (property) => {
    const user = auth.currentUser

    if (!user) {
      navigate('/signup')
      return
    }

    const savedId =
      property.savedId ||
      `${property.isHostProperty || property.isHost ? 'host' : 'property'}-${property.id}`

    const alreadySaved = savedProperties.some(
      (item) => item.savedId === savedId
    )

    const propertyRef = doc(
      db,
      'users',
      user.uid,
      'savedProperties',
      savedId
    )

    try {
      if (alreadySaved) {
        await deleteDoc(propertyRef)
      } else {
        await setDoc(propertyRef, {
          ...property,
          savedId,
          savedAt: serverTimestamp(),
        })
      }
    } catch (error) {
      console.error('Error updating saved properties:', error)
      alert('Unable to update your saved properties. Please try again.')
    }
  }

  return (
    <SavedPropertiesContext.Provider
      value={{ savedProperties, toggleSave }}
    >
      {children}
    </SavedPropertiesContext.Provider>
  )
}
