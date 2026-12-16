import React, { createContext, useState } from 'react'

export const SavedPropertiesContext = createContext()

export function SavedPropertiesProvider({ children }) {
  const [savedProperties, setSavedProperties] = useState([])

  const toggleSave = (id) => {
    setSavedProperties((prev) =>
      prev.includes(id)
        ? prev.filter((savedId) => savedId !== id)
        : [...prev, id]
    )
  }

  return (
    <SavedPropertiesContext.Provider
      value={{ savedProperties, toggleSave }}
    >
      {children}
    </SavedPropertiesContext.Provider>
  )
}