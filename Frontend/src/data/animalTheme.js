import { GiCow, GiBuffaloHead, GiGoat, GiSheep, GiHorseHead, GiDonkey, GiChicken } from 'react-icons/gi'

// Keyed by animal.icon (== animal.type — see Backend/models/animal.model.js).
export const ANIMAL_ICONS = {
  cow: GiCow,
  buffalo: GiBuffaloHead,
  goat: GiGoat,
  sheep: GiSheep,
  horse: GiHorseHead,
  donkey: GiDonkey,
  hen: GiChicken,
}

export const ANIMAL_ACCENTS = {
  cow: '#795548',
  buffalo: '#33691e',
  goat: '#1565c0',
  sheep: '#ef6c00',
  horse: '#5d4037',
  donkey: '#607d8b',
  hen: '#f9a825',
  other: '#2e7d32',
}

// Background photo for the card/detail hero. Drop a matching JPG/PNG into
// Frontend/public/animals/ named after the type (e.g. public/animals/cow.jpg)
// — falls back to public/animals/default.jpg when a type has no photo yet.
export const getAnimalBackgroundImage = (icon) => `/animals/${icon || 'default'}.jpg`

export const getAnimalAccent = (icon) => ANIMAL_ACCENTS[icon] ?? ANIMAL_ACCENTS.other
