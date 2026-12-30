import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FiShoppingBag, FiMapPin, FiTag, FiAlertCircle, FiArrowRight } from 'react-icons/fi'
import { getAdsApi } from '@/api/adsApi'
import { getErrorMessage } from '@/api/axiosClient'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import AdCardSkeleton from '@/components/ads/AdCardSkeleton'
import styles from './AdsListingPage.module.css'

export default function AdsListingPage() {
  const { t } = useTranslation()
  const [ads, setAds] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let isMounted = true

    getAdsApi()
      .then(({ data }) => {
        if (isMounted) setAds(data.ads || [])
      })
      .catch((err) => {
        if (isMounted) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const handleRetry = () => {
    setIsLoading(true)
    setError(null)
    getAdsApi()
      .then(({ data }) => setAds(data.ads || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }

  const currency = t('common.currency')

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('ads.listing.title')}</h1>
        <div className={styles.headerRight}>
          <Button to="/ads/my-ads" variant="outline" className={styles.createBtn}>
            {t('ads.myAds.title')}
          </Button>
        </div>
      </header>

      {isLoading && (
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, index) => (
            <AdCardSkeleton key={index} />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className={styles.error}>
          <FiAlertCircle aria-hidden="true" />
          <span>{error}</span>
          <button onClick={handleRetry} className={styles.retryBtn}>
            {t('common.retry')}
          </button>
        </div>
      )}

      {!isLoading && !error && ads.length === 0 && (
        <EmptyState
          icon={FiShoppingBag}
          title={t('ads.listing.noAds')}
          description={t('ads.listing.noAdsDesc')}
        />
      )}

      {!isLoading && !error && ads.length > 0 && (
        <div className={styles.grid}>
          {ads.map((ad) => (
            <article key={ad._id} className={styles.card}>
              <Link to={`/ads/${ad._id}`} className={styles.cardLink}>
                <div className={styles.imageWrapper}>
                  {ad.image ? (
                    <img src={ad.image} alt={ad.name} className={styles.image} loading="lazy" />
                  ) : (
                    <div className={styles.placeholder}>
                      <FiTag size={32} aria-hidden="true" />
                    </div>
                  )}
                  <span className={styles.typeBadge}>{t(`ads.type.${ad.type}`)}</span>
                </div>

                <div className={styles.content}>
                  <h3 className={styles.adName}>{ad.name}</h3>
                  <div className={styles.meta}>
                    <FiMapPin className={styles.metaIcon} aria-hidden="true" />
                    <span className={styles.metaText}>{ad.location}</span>
                  </div>
                  {ad.price !== null && ad.price !== undefined && (
                    <div className={styles.priceRow}>
                      <span className={styles.price}>
                        {currency} {Number(ad.price).toLocaleString()}
                      </span>
                      <span className={styles.feeLabel}>{t('ads.listing.price')}</span>
                    </div>
                  )}
                  {ad.specs && (
                    <p className={styles.specs}>{ad.specs}</p>
                  )}
                </div>
              </Link>

              <div className={styles.cardFooter}>
                <Button
                  to={`/ads/${ad._id}`}
                  variant="primary"
                  fullWidth
                  Icon={FiArrowRight}
                  className={styles.detailsBtn}
                >
                  {t('ads.listing.viewDetails')}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
