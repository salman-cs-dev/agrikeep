import {
  GiWheat,
  GiCottonFlower,
  GiBowlOfRice,
  GiCorn,
  GiSugarCane,
  GiPotato,
  GiTomato,
  GiGarlic,
  GiChiliPepper,
  GiPeas,
  GiCarrot,
  GiCabbage,
  GiVineLeaf,
  GiWatermelon,
  GiHypersonicMelon,
  GiSunflower,
  GiPeanut,
  GiSesame,
  GiBanana,
  GiFruitTree,
  GiOrangeSlice,
} from 'react-icons/gi'

// Keyed by crop.icon (the lowercased crop name the backend stores — see
// Backend/models/crops.model.js). Crops without an entry here (onion,
// cauliflower, okra, mustard, tobacco, other) fall back to a generic sprout
// icon and the "other" accent color.
export const CROP_ICONS = {
  wheat: GiWheat,
  rice: GiBowlOfRice,
  cotton: GiCottonFlower,
  maize: GiCorn,
  sugarcane: GiSugarCane,
  potato: GiPotato,
  tomato: GiTomato,
  garlic: GiGarlic,
  chili: GiChiliPepper,
  peas: GiPeas,
  carrot: GiCarrot,
  cabbage: GiCabbage,
  spinach: GiVineLeaf,
  watermelon: GiWatermelon,
  melon: GiHypersonicMelon,
  barley: GiWheat,
  gram: GiPeas,
  sunflower: GiSunflower,
  groundnut: GiPeanut,
  sesame: GiSesame,
  banana: GiBanana,
  mango: GiFruitTree,
  citrus: GiOrangeSlice,
}

export const CROP_ACCENTS = {
  wheat: '#a1651d',
  rice: '#1565c0',
  cotton: '#00796b',
  maize: '#4caf50',
  sugarcane: '#6d4c1f',
  potato: '#8d6e63',
  tomato: '#e53935',
  onion: '#7b1fa2',
  garlic: '#9e9d24',
  chili: '#d84315',
  peas: '#66bb6a',
  carrot: '#fb8c00',
  cauliflower: '#b0a34c',
  cabbage: '#558b2f',
  spinach: '#2e7d32',
  okra: '#33691e',
  watermelon: '#c2185b',
  melon: '#fdd835',
  barley: '#bfa14a',
  gram: '#827717',
  mustard: '#f9a825',
  sunflower: '#fbc02d',
  groundnut: '#a1887f',
  sesame: '#6d4c41',
  tobacco: '#5d4037',
  banana: '#ffca28',
  mango: '#ff8f00',
  citrus: '#f57f17',
  other: '#2e7d32',
}

// Background photo for the card/detail hero. Drop a matching JPG/PNG into
// Frontend/public/crops/ named after the crop key (e.g. public/crops/wheat.jpg)
// — falls back to public/crops/default.jpg when a crop has no photo yet.
export const getCropBackgroundImage = (icon) => `/crops/${icon || 'default'}.jpg`

export const getCropAccent = (icon) => CROP_ACCENTS[icon] ?? CROP_ACCENTS.other
