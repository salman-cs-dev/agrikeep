import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiShoppingBag, FiSearch } from 'react-icons/fi'
import { getProductsApi } from '@/api/productShopApi'
import EmptyState from '@/components/common/EmptyState'
import ProductCard from '@/components/products/ProductCard'
import ProductCardSkeleton from '@/components/products/ProductCardSkeleton'
import styles from './ProductShopPage.module.css'

export default function ProductShopPage() {
  const { t } = useTranslation()
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('createdAt')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isMounted = true

    getProductsApi({
      search: search || undefined,
      limit: 1000,
      sort,
    })
      .then(({ data }) => {
        if (isMounted) {
          setProducts(data.products)
          setError(null)
        }
      })
      .catch((err) => {
        if (isMounted) setError(err.message)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [search, sort, reloadKey])

  const handleSearchChange = (value) => {
    setIsLoading(true)
    setSearch(value)
  }

  const handleSortChange = (value) => {
    if (value === sort) return
    setIsLoading(true)
    setSort(value)
  }

  const handleRetry = () => {
    setIsLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('productShop.title')}</h1>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.searchWrapper}>
          <FiSearch className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            className={styles.searchInput}
            placeholder={t('productShop.searchPlaceholder')}
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            aria-label={t('productShop.searchPlaceholder')}
          />
        </div>

        <div className={styles.filterGroup}>
          <select
            className={styles.sortSelect}
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            aria-label={t('productShop.sortBy')}
          >
            <option value="createdAt">{t('productShop.sort.newest')}</option>
            <option value="price">{t('productShop.sort.priceLow')}</option>
            <option value="priceDesc">{t('productShop.sort.priceHigh')}</option>
            <option value="name">{t('productShop.sort.name')}</option>
          </select>
        </div>
      </div>

      {error && (
        <div className={styles.error}>
          {error}
          <button onClick={handleRetry} className={styles.retryBtn}>
            {t('productShop.retry')}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : products.length === 0 ? (
        search ? (
          <p className={styles.noResults}>{t('productShop.noResults')}</p>
        ) : (
          <EmptyState
            icon={FiShoppingBag}
            title={t('productShop.noProducts')}
            description={t('productShop.noProductsDesc')}
          />
        )
      ) : (
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
