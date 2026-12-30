import { FiBookOpen } from 'react-icons/fi'
import { FaCalculator } from 'react-icons/fa'
import { GiSprout, GiWheat, GiCottonFlower, GiWaterTank } from 'react-icons/gi'

export const GUIDES = [
  {
    id: 'getting-started',
    icon: FiBookOpen,
    category: 'app',
    image: 'https://images.unsplash.com/photo-1719921781743-23133491b844?w=900&q=80&auto=format&fit=crop',
    titleKey: 'guide.items.gettingStarted.title',
    descriptionKey: 'guide.items.gettingStarted.description',
    paragraphsKey: 'guide.items.gettingStarted.paragraphs',
  },
  {
    id: 'manage-crops',
    icon: GiSprout,
    category: 'app',
    image: 'https://images.unsplash.com/photo-1731826000529-11e4abc92e78?w=900&q=80&auto=format&fit=crop',
    titleKey: 'guide.items.manageCrops.title',
    descriptionKey: 'guide.items.manageCrops.description',
    paragraphsKey: 'guide.items.manageCrops.paragraphs',
  },
  {
    id: 'track-hisab',
    icon: FaCalculator,
    category: 'app',
    image: 'https://images.unsplash.com/photo-1709880945165-d2208c6ad2ec?w=900&q=80&auto=format&fit=crop',
    titleKey: 'guide.items.trackHisab.title',
    descriptionKey: 'guide.items.trackHisab.description',
    paragraphsKey: 'guide.items.trackHisab.paragraphs',
  },
  {
    id: 'wheat-guide',
    icon: GiWheat,
    category: 'farming',
    image: 'https://images.unsplash.com/photo-1786241455839-d39081f9efd0?w=900&q=80&auto=format&fit=crop',
    titleKey: 'guide.items.wheatGuide.title',
    descriptionKey: 'guide.items.wheatGuide.description',
    paragraphsKey: 'guide.items.wheatGuide.paragraphs',
  },
  {
    id: 'cotton-guide',
    icon: GiCottonFlower,
    category: 'farming',
    image: 'https://images.unsplash.com/photo-1761069183521-fc1a0d8be3dd?w=900&q=80&auto=format&fit=crop',
    titleKey: 'guide.items.cottonGuide.title',
    descriptionKey: 'guide.items.cottonGuide.description',
    paragraphsKey: 'guide.items.cottonGuide.paragraphs',
  },
  {
    id: 'irrigation-guide',
    icon: GiWaterTank,
    category: 'farming',
    image: 'https://images.unsplash.com/photo-1692369584496-3216a88f94c1?w=900&q=80&auto=format&fit=crop',
    titleKey: 'guide.items.irrigationGuide.title',
    descriptionKey: 'guide.items.irrigationGuide.description',
    paragraphsKey: 'guide.items.irrigationGuide.paragraphs',
  },
]
