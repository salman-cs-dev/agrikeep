import { useTranslation } from 'react-i18next'
import { FiHome } from 'react-icons/fi'
import Seo from '@/components/common/Seo'
import Button from '@/components/common/Button'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <>
      <Seo title={t('notFound.title')} description={t('notFound.description')} path="/404" noIndex />
      <main className={styles.page}>
        <p className={styles.code}>404</p>
        <h1 className={styles.heading}>{t('notFound.heading')}</h1>
        <p className={styles.description}>{t('notFound.description')}</p>
        <Button to="/" variant="primary" icon={FiHome}>
          {t('notFound.backHome')}
        </Button>
      </main>
    </>
  )
}
