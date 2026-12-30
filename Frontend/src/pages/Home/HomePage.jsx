import { useTranslation } from 'react-i18next'
import Seo from '@/components/common/Seo'
import HeroContainer from '@/components/home/HeroContainer'
import MandiRates from '@/components/home/MandiRates'
import FarmingTipsSection from '@/components/home/FarmingTipsSection'
import ExternalResourcesSection from '@/components/home/ExternalResourcesSection'
import GuideSection from '@/components/home/GuideSection'
import FeedbackSection from '@/components/home/FeedbackSection'
import styles from './HomePage.module.css'

export default function HomePage() {
  const { t } = useTranslation()

  return (
    <>
      <Seo title={t('home.title')} description={t('home.description')} path="/home" />
      <main className={styles.page}>
        <div className={styles.content}>
          <HeroContainer />
          <MandiRates />
          <ExternalResourcesSection />
          <FarmingTipsSection />
          <GuideSection />
          <FeedbackSection />
        </div>
      </main>
    </>
  )
}
