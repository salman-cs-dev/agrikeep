import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiArrowLeft } from 'react-icons/fi'
import Seo from '@/components/common/Seo'
import { GUIDES } from '@/data/guides'
import styles from './GuideDetailPage.module.css'

export default function GuideDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const guide = useMemo(() => GUIDES.find((item) => item.id === id), [id])

  if (!guide) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <p className={styles.notFound}>{t('guide.detail.notFound')}</p>
          <Link to="/guide" className={styles.backLink}>
            <FiArrowLeft aria-hidden="true" />
            {t('guide.detail.backToGuide')}
          </Link>
        </div>
      </main>
    )
  }

  const Icon = guide.icon
  const paragraphs = t(guide.paragraphsKey, { returnObjects: true })

  return (
    <>
      <Seo title={t(guide.titleKey)} description={t(guide.descriptionKey)} path={`/guide/${guide.id}`} />
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.header}>
            <Link to="/guide" className={styles.backButton} aria-label={t('guide.detail.backToGuide')}>
              <FiArrowLeft aria-hidden="true" />
            </Link>
            <span className={styles.headerIcon}>
              <Icon aria-hidden="true" />
            </span>
            <div>
              <span className={styles.category}>{t(`guide.category.${guide.category}`)}</span>
              <h1 className={styles.title}>{t(guide.titleKey)}</h1>
            </div>
          </div>

          <div className={styles.card}>
            <img src={guide.image} alt="" className={styles.image} />
            <div className={styles.body}>
              {Array.isArray(paragraphs) &&
                paragraphs.map((paragraph, index) => (
                  <p key={index} className={styles.paragraph}>
                    {paragraph}
                  </p>
                ))}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
