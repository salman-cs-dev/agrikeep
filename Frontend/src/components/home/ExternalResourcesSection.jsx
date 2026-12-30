import { useTranslation } from 'react-i18next'
import { FiExternalLink } from 'react-icons/fi'
import { FARMING_RESOURCES } from '@/data/farmingResources'
import styles from './ExternalResourcesSection.module.css'

export default function ExternalResourcesSection() {
  const { t } = useTranslation()

  return (
    <section className={styles.section} aria-label={t('home.resources.title')}>
      <h2 className={styles.title}>{t('home.resources.title')}</h2>
      <p className={styles.subtitle}>{t('home.resources.subtitle')}</p>

      <div className={styles.list}>
        {FARMING_RESOURCES.map(({ id, name, description, url, icon: Icon }) => (
          <a
            key={id}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.item}
            aria-label={`${name} (${t('home.resources.opensInNewTab')})`}
          >
            <span className={styles.icon}>
              <Icon aria-hidden="true" />
            </span>
            <span className={styles.itemBody}>
              <span className={styles.itemName}>
                {name}
                <FiExternalLink className={styles.externalIcon} aria-hidden="true" />
              </span>
              <span className={styles.itemDescription}>{description}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
