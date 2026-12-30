// Cloudinary image URL mapper for crops and animals
// Replace these with your actual Cloudinary URLs

// Fallback/default Cloudinary URLs
const DEFAULT_CROP_IMAGE = 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879567/agrikeep/crops/default.jpg';
const DEFAULT_ANIMAL_IMAGE = 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879569/agrikeep/animals/default.jpg';

// Crop image URLs mapped by crop name (lowercased, matching the crop.icon field)
const CROP_IMAGES = {
  wheat: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879549/agrikeep/crops/wheat.jpg',
  rice: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879527/agrikeep/crops/rice.jpg',
  cotton: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879492/agrikeep/crops/cotton.jpg',
  sugarcane: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879539/agrikeep/crops/sugarcane.jpg',
  maize: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879502/agrikeep/crops/maize.jpg',
  potato: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879525/agrikeep/crops/potato.jpg',
  tomato: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879544/agrikeep/crops/tomato.jpg',
  onion: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879520/agrikeep/crops/onion.jpg',
  garlic: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879493/agrikeep/crops/garlic.jpg',
  chili: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879485/agrikeep/crops/chili.jpg',
  peas: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879522/agrikeep/crops/peas.jpg',
  carrot: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879480/agrikeep/crops/carrot.jpg',
  cauliflower: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879481/agrikeep/crops/cauliflower.jpg',
  cabbage: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879479/agrikeep/crops/cabbage.jpg',
  spinach: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879536/agrikeep/crops/spinach.jpg',
  okra: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879567/agrikeep/crops/default.jpg',
  watermelon: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879547/agrikeep/crops/watermelon.jpg',
  melon: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879506/agrikeep/crops/melon.jpg',
  barley: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879476/agrikeep/crops/barley.jpg',
  gram: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879498/agrikeep/crops/gram.jpg',
  mustard: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879510/agrikeep/crops/mustard.jpg',
  sunflower: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879541/agrikeep/crops/sunflower.jpg',
  groundnut: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879501/agrikeep/crops/groundnut.jpg',
  sesame: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879530/agrikeep/crops/sesame.jpg',
  tobacco: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789923821/tabaco.jpg',
  banana: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879475/agrikeep/crops/banana.jpg',
  mango: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879504/agrikeep/crops/mango.jpg',
  citrus: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879489/agrikeep/crops/citrus.jpg',
  other: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879567/agrikeep/crops/default.jpg',
};

// Animal image URLs mapped by animal type (matching the animal.type/icon field)
const ANIMAL_IMAGES = {
  cow: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879553/agrikeep/animals/cow.jpg',
  buffalo: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879551/agrikeep/animals/buffalo.jpg',
  goat: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879559/agrikeep/animals/goat.jpg',
  sheep: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879565/agrikeep/animals/sheep.jpg',
  horse: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879563/agrikeep/animals/horse.jpg',
  donkey: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879557/agrikeep/animals/donkey.jpg',
  hen: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879561/agrikeep/animals/hen.jpg',
  other: 'https://res.cloudinary.com/sr2sxq5b/image/upload/v1789879569/agrikeep/animals/other.jpg',
};

/**
 * Get Cloudinary image URL for a crop by its name/icon
 * @param {string} cropName - The crop name (lowercased, e.g., 'wheat', 'onion')
 * @returns {string} Cloudinary image URL
 */
const getCropImageUrl = (cropName) => {
  const key = (cropName || '').toLowerCase().trim();
  return CROP_IMAGES[key] || DEFAULT_CROP_IMAGE;
};

/**
 * Get Cloudinary image URL for an animal by its type
 * @param {string} animalType - The animal type (e.g., 'cow', 'hen')
 * @returns {string} Cloudinary image URL
 */
const getAnimalImageUrl = (animalType) => {
  const key = (animalType || '').toLowerCase().trim();
  return ANIMAL_IMAGES[key] || DEFAULT_ANIMAL_IMAGE;
};

module.exports = {
  CROP_IMAGES,
  ANIMAL_IMAGES,
  DEFAULT_CROP_IMAGE,
  DEFAULT_ANIMAL_IMAGE,
  getCropImageUrl,
  getAnimalImageUrl,
};