import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { FiArrowRight } from 'react-icons/fi'
import { GiWheat, GiCottonFlower, GiBowlOfRice, GiCorn } from 'react-icons/gi'
import Button from '@/components/common/Button'
import { getMandiRatesApi } from '@/api/mandiApi'
import { setMandiRates } from '@/features/mandi/mandiSlice'
import styles from './MandiRates.module.css'

const CROP_ICONS = {
  wheat: GiWheat,
  cotton: GiCottonFlower,
  basmatiRice: GiBowlOfRice,
  maize: GiCorn,
}

const FEATURED_CROPS = ['wheat', 'cotton', 'basmatiRice', 'maize']

/**
 * Live mandi (market) rates for key crops, fetched from the backend
 * (features/mandi/mandiSlice holds the last known values as a fallback).
 */
export default function MandiRates() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const { unit, lastUpdated, lastUpdatedMinutesAgo, crops } = useSelector(
    (state) => state.mandi,
  )

  useEffect(() => {
    let isMounted = true

    getMandiRatesApi()
      .then(({ data }) => {
        if (isMounted) dispatch(setMandiRates(data))
      })
      .catch(() => {
        // Keep the last known rates on failure.
      })

    return () => {
      isMounted = false
    }
  }, [dispatch])

  const featuredCrops = useMemo(() => {
    const byId = new Map(crops.map((crop) => [crop.id, crop]))
    return FEATURED_CROPS.map((cropId) => byId.get(cropId)).filter(Boolean)
  }, [crops])

  const currency = t('mandi.currency')

  return (
    <section className={styles.mandi} aria-label={t('mandi.title', { unit })}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>{t('mandi.title', { unit })}</h2>
          <span className={styles.liveBadge}>
            <span className={styles.liveDot} aria-hidden="true" />
            {t('mandi.live')}
          </span>
        </div>

        <Button
          to="/crops-rates"
          variant="outline"
          icon={FiArrowRight}
          className={styles.viewAllButton}
        >
          {t('mandi.viewAll')}
        </Button>
      </div>

      {featuredCrops.length === 0 ? (
        <p className={styles.noResults}>{t('mandi.notAvailable')}</p>
      ) : (
        <div className={styles.cardsRow}>
          {featuredCrops.map((crop) => {
            const Icon = CROP_ICONS[crop.icon] || CROP_ICONS[crop.id]

            return (
              <article key={crop.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <span className={styles.cropIcon}>
                    <Icon aria-hidden="true" />
                  </span>
                  <span className={styles.cropName}>
                    {t(`mandi.crops.${crop.id}.name`)}
                    <span className={styles.cropLocalName}>
                      {' '}
                      ({t(`mandi.crops.${crop.id}.localName`)})
                    </span>
                  </span>
                </div>

                <p className={styles.price}>
                  {currency} {crop.price.toLocaleString()}
                  <span className={styles.priceUnit}>{t('mandi.perUnit', { unit })}</span>
                </p>

                {crop.min !== null && crop.min !== undefined && crop.max !== null && crop.max !== undefined && (
                  <p className={styles.priceRange}>
                    {currency} {crop.min.toLocaleString()} – {crop.max.toLocaleString()}
                  </p>
                )}

                {crop.cities?.length > 0 && (
                  <p className={styles.cityCount}>
                    {t('mandi.cityCount', { count: crop.cities.length })}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}

      {lastUpdated ? (
        <p className={styles.lastUpdated}>
          {t('mandi.lastUpdatedOn', { date: lastUpdated })}
        </p>
      ) : (
        lastUpdatedMinutesAgo !== null && (
          <p className={styles.lastUpdated}>
            {t('mandi.lastUpdated', { minutes: lastUpdatedMinutesAgo })}
          </p>
        )
      )}
    </section>
  )
}
