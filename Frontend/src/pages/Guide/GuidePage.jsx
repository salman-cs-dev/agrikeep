import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiSearch } from 'react-icons/fi'
import Seo from '@/components/common/Seo'
import GuideCard from '@/components/guide/GuideCard'
import { GUIDES } from '@/data/guides'
import styles from './GuidePage.module.css'

export default function GuidePage() {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')

  const filteredGuides = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return GUIDES
    return GUIDES.filter((guide) => t(guide.titleKey).toLowerCase().includes(normalized))
  }, [query, t])

  return (
    <>
      <Seo title={t('guide.page.title')} description={t('guide.page.description')} path="/guide" />
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.header}>
            <h1 className={styles.title}>{t('guide.page.title')}</h1>
            <p className={styles.subtitle}>{t('guide.page.description')}</p>
          </div>

          <div className={styles.searchBox}>
            <FiSearch className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              className={styles.searchInput}
              placeholder={t('guide.page.searchPlaceholder')}
              aria-label={t('guide.page.searchPlaceholder')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          {filteredGuides.length === 0 ? (
            <p className={styles.noResults}>{t('guide.page.noResults')}</p>
          ) : (
            <div className={styles.grid}>
              {filteredGuides.map((guide) => (
                <GuideCard key={guide.id} guide={guide} />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
