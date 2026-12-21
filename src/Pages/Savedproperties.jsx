
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react'

import { onAuthStateChanged } from 'firebase/auth'
import {
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'

export const SavedPropertiesContext = createContext()

export function SavedPropertiesProvider({ children }) {
  const [savedProperties, setSavedProperties] = useState([])
  const [loadingSaved, setLoadingSaved] = useState(true)
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      setLoadingSaved(true)

      if (!user) {
        setSavedProperties([])
        setLoadingSaved(false)
        return
      }

      try {
        const savedRef = doc(
          db,
          'users',
          user.uid,
          'savedProperties',
          'list'
        )

        const savedSnap = await getDoc(savedRef)

        if (savedSnap.exists()) {
          setSavedProperties(savedSnap.data().propertyIds || [])
        } else {
          setSavedProperties([])
        }
      } catch (error) {
        console.error('Error loading saved properties:', error)
        setSavedProperties([])
      } finally {
        setLoadingSaved(false)
      }
    })

    return () => unsubscribe()
  }, [])

  const toggleSave = async (propertyId) => {
    if (!currentUser) {
      alert('Please log in to save properties.')
      return
    }

    try {
      const savedRef = doc(
        db,
        'users',
        currentUser.uid,
        'savedProperties',
        'list'
      )

      const updatedProperties = savedProperties.includes(propertyId)
        ? savedProperties.filter((id) => id !== propertyId)
        : [...savedProperties, propertyId]

      await setDoc(savedRef, {
        propertyIds: updatedProperties,
        updatedAt: new Date(),
      })

      setSavedProperties(updatedProperties)
    } catch (error) {
      console.error('Error updating saved properties:', error)
      alert('Unable to update saved properties. Please try again.')
    }
  }

  return (
    <SavedPropertiesContext.Provider
      value={{
        savedProperties,
        toggleSave,
        loadingSaved,
      }}
    >
      {children}
    </SavedPropertiesContext.Provider>
  )
}

export function useSavedProperties() {
  return useContext(SavedPropertiesContext)
}
