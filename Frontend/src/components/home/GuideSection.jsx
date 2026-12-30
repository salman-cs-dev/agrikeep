import { useTranslation } from 'react-i18next'
import { FiBookOpen, FiArrowRight } from 'react-icons/fi'
import Button from '@/components/common/Button'
import GuideCard from '@/components/guide/GuideCard'
import { GUIDES } from '@/data/guides'
import styles from './GuideSection.module.css'

export default function GuideSection() {
  const { t } = useTranslation()
  const guides = GUIDES.slice(0, 3)

  return (
    <section className={styles.section} aria-label={t('guide.section.title')}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <FiBookOpen className={styles.headerIcon} aria-hidden="true" />
          <h2 className={styles.title}>{t('guide.section.title')}</h2>
        </div>
        <Button
          to="/guide"
          variant="outline"
          icon={FiArrowRight}
          className={styles.viewMore}
        >
          {t('guide.section.viewMore')}
        </Button>
      </header>

      <div className={styles.grid}>
        {guides.map((guide) => (
          <GuideCard key={guide.id} guide={guide} />
        ))}
      </div>
    </section>
  )
}
