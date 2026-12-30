import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FiAlertCircle,
  FiArrowRight,
  FiCalendar,
  FiMapPin,
  FiPlus,
  FiTag,
  FiTrash2,
} from 'react-icons/fi'
import { getMyAdsApi, updateAdStatusApi, deleteAdApi, payFeeApi } from '@/api/adsApi'
import { getErrorMessage } from '@/api/axiosClient'
import { toast } from 'react-toastify'
import Button from '@/components/common/Button'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import AdCardSkeleton from '@/components/ads/AdCardSkeleton'
import AdFormModal from '@/components/ads/AdFormModal'
import styles from './MyAdsPage.module.css'

const STATUS_LABELS = {
  pending_payment: 'ads.status.pendingPayment',
  active: 'ads.status.active',
  sold: 'ads.status.sold',
  expired: 'ads.status.expired',
}

const DAY_IN_MS = 24 * 60 * 60 * 1000

const getDaysLeft = (expiresAt) => {
  const remaining = new Date(expiresAt).getTime() - Date.now()
  return Math.max(0, Math.ceil(remaining / DAY_IN_MS))
}

export default function MyAdsPage() {
  const { t } = useTranslation()
  const [ads, setAds] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [deletingAd, setDeletingAd] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [payingId, setPayingId] = useState(null)

  useEffect(() => {
    let isMounted = true

    getMyAdsApi()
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

  const handleMarkStatus = async (adId, status) => {
    try {
      await updateAdStatusApi(adId, status)
      setAds((prev) => prev.map((ad) => (ad._id === adId ? { ...ad, status } : ad)))
      toast.success(t('ads.myAds.updated'))
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handlePayFee = async (adId) => {
    setPayingId(adId)
    try {
      const { data } = await payFeeApi(adId)
      setAds((prev) => prev.map((ad) => (ad._id === adId ? data.ad : ad)))
      toast.success(t('ads.myAds.activated'))
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setPayingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deletingAd) return
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deleteAdApi(deletingAd._id)
      setAds((prev) => prev.filter((ad) => ad._id !== deletingAd._id))
      setDeletingAd(null)
      toast.success(t('ads.myAds.deleted'))
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleAdSaved = (savedAd) => {
    setAds((prev) => [savedAd, ...prev])
    toast.success(t('ads.myAds.created'))
  }

  const currency = t('common.currency')

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>{t('ads.myAds.title')}</h1>
          <p className={styles.subtitle}>{t('ads.myAds.subtitle')}</p>
        </div>
        <Button variant="primary" icon={FiPlus} onClick={() => setIsCreateOpen(true)}>
          {t('ads.myAds.createAd')}
        </Button>
      </header>

      {error && (
        <div className={styles.error} role="alert">
          <FiAlertCircle aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {isLoading && (
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, index) => (
            <AdCardSkeleton key={index} showActions />
          ))}
        </div>
      )}

      {!isLoading && !error && ads.length === 0 && (
        <EmptyState
          icon={FiTag}
          title={t('ads.myAds.noAds')}
          description={t('ads.myAds.noAdsDesc')}
          actionLabel={t('ads.myAds.createAd')}
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      {!isLoading && !error && ads.length > 0 && (
        <div className={styles.grid}>
          {ads.map((ad) => {
            const daysLeft = ad.expiresAt ? getDaysLeft(ad.expiresAt) : 0

            return (
              <article key={ad._id} className={styles.card}>
                <div className={styles.imageWrapper}>
                  {ad.image ? (
                    <img src={ad.image} alt={ad.name} className={styles.image} loading="lazy" />
                  ) : (
                    <div className={styles.placeholder}>
                      <FiTag size={32} aria-hidden="true" />
                    </div>
                  )}

                  <div className={styles.badges}>
                    <span className={styles.typeBadge}>{t(`ads.type.${ad.type}`)}</span>
                    <span className={`${styles.statusBadge} ${styles[ad.status]}`}>
                      {t(STATUS_LABELS[ad.status] || 'ads.status.active')}
                    </span>
                  </div>

                  <div className={styles.topActions}>
                    <button
                      type="button"
                      className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                      onClick={() => {
                        setDeletingAd(ad)
                        setDeleteError('')
                      }}
                      aria-label={t('ads.myAds.delete')}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </div>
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
                      <span className={styles.feeLabel}>{t('ads.myAds.price')}</span>
                    </div>
                  )}
                  {ad.expiresAt && (
                    <div className={styles.expiry}>
                      <FiCalendar className={styles.metaIcon} aria-hidden="true" />
                      <span className={styles.metaText}>
                        {t('ads.myAds.expiresOn', {
                          date: new Date(ad.expiresAt).toLocaleDateString(),
                        })}
                        {ad.status === 'active' && daysLeft > 0
                          ? ` · ${t('ads.myAds.daysLeft', { count: daysLeft })}`
                          : ''}
                      </span>
                    </div>
                  )}
                  {ad.specs && <p className={styles.specs}>{ad.specs}</p>}
                </div>

                {(ad.status === 'pending_payment' || ad.status === 'active') && (
                  <div className={styles.actions}>
                    {ad.status === 'pending_payment' && (
                      <Button
                        variant="outline"
                        onClick={() => handlePayFee(ad._id)}
                        disabled={payingId === ad._id}
                        size="small"
                      >
                        {payingId === ad._id
                          ? t('common.loading')
                          : t('ads.myAds.payActivate')}
                      </Button>
                    )}
                    {ad.status === 'active' && (
                      <>
                        <Button
                          variant="outline"
                          onClick={() => handleMarkStatus(ad._id, 'sold')}
                          size="small"
                        >
                          {t('ads.myAds.markSold')}
                        </Button>
                        <Button
                          variant="outline"
                          to={`/ads/${ad._id}`}
                          icon={FiArrowRight}
                          size="small"
                        >
                          {t('ads.myAds.viewDetails')}
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      <AdFormModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSaved={handleAdSaved}
      />

      <ConfirmDialog
        open={Boolean(deletingAd)}
        title={t('ads.myAds.deleteConfirmTitle')}
        message={t('ads.myAds.deleteConfirmMessage')}
        confirmLabel={t('ads.myAds.deleteConfirm')}
        danger
        isSubmitting={isDeleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={() => {
          if (!isDeleting) {
            setDeletingAd(null)
            setDeleteError('')
          }
        }}
      />
    </div>
  )
}
