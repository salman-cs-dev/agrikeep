import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiSearch } from 'react-icons/fi'
import {
  GiWheat,
  GiCottonFlower,
  GiBowlOfRice,
  GiCorn,
  GiSugarCane,
  GiPotato,
  GiPlantRoots,
  GiTomato,
  GiPeas,
  GiSeedling,
  GiSunflower,
  GiSprout,
} from 'react-icons/gi'
import Seo from '@/components/common/Seo'
import EmptyState from '@/components/common/EmptyState'
import Skeleton from '@/components/common/Skeleton'
import { getMandiRatesApi } from '@/api/mandiApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './CropsRatesPage.module.css'

const CROP_ICONS = {
  wheat: GiWheat,
  cotton: GiCottonFlower,
  basmatiRice: GiBowlOfRice,
  riceIrri: GiBowlOfRice,
  maize: GiCorn,
  sugarcane: GiSugarCane,
  potato: GiPotato,
  onion: GiPlantRoots,
  tomato: GiTomato,
  gram: GiPeas,
  mustard: GiSeedling,
  sunflower: GiSunflower,
}

export default function CropsRatesPage() {
  const { t } = useTranslation()
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('all')

  useEffect(() => {
    let isMounted = true

    getMandiRatesApi()
      .then((response) => {
        if (isMounted) setData(response.data)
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

  const unit = data?.unit || '40kg'
  const cities = data?.cities || []
  const currency = t('mandi.currency')

  const filteredCrops = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return (data?.crops || []).filter((crop) => {
      if (!normalized) return true

      const name = t(`mandi.crops.${crop.id}.name`).toLowerCase()
      const localName = t(`mandi.crops.${crop.id}.localName`).toLowerCase()

      return name.includes(normalized) || localName.includes(normalized)
    })
  }, [data, query, t])

  const visibleCrops = useMemo(() => {
    if (city === 'all') return filteredCrops
    return filteredCrops.filter((crop) =>
      (crop.cities || []).some((entry) => entry.city === city),
    )
  }, [city, filteredCrops])

  return (
    <>
      <Seo
        title={t('cropsRates.title')}
        description={t('cropsRates.description')}
        path="/crops-rates"
      />
      <main className={styles.page}>
        <div className={styles.content}>
          <header className={styles.header}>
            <div className={styles.headerText}>
              <h1 className={styles.title}>{t('cropsRates.title')}</h1>
              {isLoading ? (
                <Skeleton width="16rem" height="0.95rem" />
              ) : (
                <p className={styles.meta}>
                  {data?.lastUpdated &&
                    t('cropsRates.lastUpdated', { date: data.lastUpdated })}
                  {data?.source && (
                    <span className={styles.source}>
                      {t('cropsRates.source', { source: data.source })}
                    </span>
                  )}
                </p>
              )}
            </div>
          </header>

          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                className={styles.searchInput}
                placeholder={t('cropsRates.searchPlaceholder')}
                aria-label={t('cropsRates.searchPlaceholder')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <label className={styles.cityField}>
              <span className={styles.cityLabel}>{t('cropsRates.city')}</span>
              <select
                className={styles.citySelect}
                value={city}
                onChange={(event) => setCity(event.target.value)}
              >
                <option value="all">{t('cropsRates.allCities')}</option>
                {cities.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {isLoading && (
            <div className={styles.grid}>
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className={styles.skeletonCard}>
                  <div className={styles.skeletonHeader}>
                    <Skeleton width="2.4rem" height="2.4rem" circle />
                    <Skeleton width="60%" height="1rem" />
                  </div>
                  <Skeleton width="45%" height="1.5rem" />
                  <Skeleton width="100%" height="0.9rem" />
                  <Skeleton width="100%" height="0.9rem" />
                  <Skeleton width="100%" height="0.9rem" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && error && <p className={styles.status}>{error}</p>}

          {!isLoading && !error && visibleCrops.length === 0 && (
            <EmptyState
              icon={GiWheat}
              title={t('cropsRates.empty')}
              description={t('cropsRates.emptyHint')}
            />
          )}

          {!isLoading && !error && visibleCrops.length > 0 && (
            <div className={styles.grid}>
              {visibleCrops.map((crop) => {
                const Icon = CROP_ICONS[crop.icon] || CROP_ICONS[crop.id] || GiSprout
                const cityRates = city === 'all' ? crop.cities || [] : (crop.cities || []).filter((entry) => entry.city === city)
                const activeRate = city === 'all' ? null : cityRates[0]
                const displayPrice = activeRate?.price ?? crop.price
                const displayMin = activeRate?.min ?? crop.min
                const displayMax = activeRate?.max ?? crop.max
                const rows =
                  cityRates.length > 0
                    ? cityRates
                    : [{ city: null, price: crop.price, min: crop.min, max: crop.max }]

                return (
                  <article key={crop.id} className={styles.card}>
                    <div className={styles.cardHeader}>
                      <span className={styles.cropIcon}>
                        <Icon aria-hidden="true" />
                      </span>
                      <div className={styles.cropInfo}>
                        <h2 className={styles.cropName}>{t(`mandi.crops.${crop.id}.name`)}</h2>
                        <span className={styles.cropLocalName}>
                          {t(`mandi.crops.${crop.id}.localName`)}
                        </span>
                      </div>
                      <div className={styles.priceBlock}>
                        <span className={styles.priceLabel}>
                          {city === 'all' ? t('cropsRates.overall') : city}
                        </span>
                        <span className={styles.price}>
                          {currency} {displayPrice.toLocaleString()}
                        </span>
                        <span className={styles.priceUnit}>
                          {t('mandi.perUnit', { unit })}
                        </span>
                      </div>
                    </div>

                    {displayMin !== null &&
                      displayMin !== undefined &&
                      displayMax !== null &&
                      displayMax !== undefined && (
                        <p className={styles.range}>
                          {currency} {displayMin.toLocaleString()} – {displayMax.toLocaleString()}
                        </p>
                      )}

                    <div className={styles.rateList}>
                      {rows.map((row, index) => (
                        <div key={row.city || `all-${index}`} className={styles.rateRow}>
                          <span className={styles.rateCity}>
                            {row.city || t('cropsRates.allMarkets')}
                          </span>
                          {row.min !== null &&
                            row.min !== undefined &&
                            row.max !== null &&
                            row.max !== undefined && (
                              <span className={styles.rateRange}>
                                {currency} {row.min.toLocaleString()} – {row.max.toLocaleString()}
                              </span>
                            )}
                          <span className={styles.rateAvg}>
                            {currency} {row.price.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
