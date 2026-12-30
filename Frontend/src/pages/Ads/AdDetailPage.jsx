import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiArrowLeft, FiMapPin, FiTag, FiUser, FiAlertCircle, FiMessageCircle } from 'react-icons/fi'
import { getAdDetailApi } from '@/api/adsApi'
import { startConversationApi } from '@/api/conversationApi'
import { getErrorMessage } from '@/api/axiosClient'
import Button from '@/components/common/Button'
import styles from './AdDetailPage.module.css'

export default function AdDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const [ad, setAd] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [contactError, setContactError] = useState('')
  const [startingChat, setStartingChat] = useState(false)

  useEffect(() => {
    let isMounted = true

    getAdDetailApi(id)
      .then(({ data }) => {
        if (isMounted) setAd(data.ad)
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
  }, [id])

  const currency = t('common.currency')

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.skeleton}>
          <div className={styles.skeletonImage} />
          <div className={styles.skeletonText} />
          <div className={styles.skeletonText} style={{ width: '55%' }} />
          <div className={styles.skeletonText} style={{ width: '40%' }} />
        </div>
      </div>
    )
  }

  if (error || !ad) {
    return (
      <div className={styles.page}>
        <div className={styles.errorState}>
          <FiAlertCircle className={styles.errorIcon} aria-hidden="true" />
          <h2 className={styles.errorTitle}>{t('ads.detail.notFound')}</h2>
          <p className={styles.errorText}>{error || t('ads.detail.notFoundDesc')}</p>
          <Link to="/ads" className={styles.backLink}>
            <FiArrowLeft aria-hidden="true" />
            {t('ads.detail.backToAds')}
          </Link>
        </div>
      </div>
    )
  }

  const seller = ad.farmer || {}
  const isOwner = Boolean(user?.id && seller._id && String(user.id) === String(seller._id))

  const handleContactSeller = async () => {
    if (!seller._id || startingChat) return
    setStartingChat(true)
    setContactError('')
    try {
      const { data } = await startConversationApi(seller._id, ad._id)
      navigate(`/messages/${data.conversation.id}`)
    } catch (err) {
      setContactError(getErrorMessage(err))
    } finally {
      setStartingChat(false)
    }
  }

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/ads" className={styles.breadcrumbItem}>
          <FiArrowLeft aria-hidden="true" />
          {t('ads.detail.backToAds')}
        </Link>
        <span className={styles.breadcrumbSeparator} aria-hidden="true">/</span>
        <span className={styles.breadcrumbCurrent} aria-current="page">{ad.name}</span>
      </nav>

      <div className={styles.layout}>
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            {ad.image ? (
              <img src={ad.image} alt={ad.name} />
            ) : (
              <div className={styles.placeholder}>
                <FiTag size={48} aria-hidden="true" />
              </div>
            )}
            <span className={styles.typeBadge}>{t(`ads.type.${ad.type}`)}</span>
          </div>
        </div>

        <div className={styles.info}>
          <div className={styles.header}>
            <span className={styles.statusBadge}>{t(`ads.status.${ad.status}`)}</span>
            <h1 className={styles.adName}>{ad.name}</h1>
          </div>

          {ad.price !== null && ad.price !== undefined && (
            <div className={styles.priceRow}>
              <span className={styles.price}>
                {currency} {Number(ad.price).toLocaleString()}
              </span>
              <span className={styles.feeLabel}>{t('ads.detail.price')}</span>
            </div>
          )}

          <div className={styles.metaRow}>
            <FiMapPin className={styles.metaIcon} aria-hidden="true" />
            <span className={styles.metaText}>{ad.location}</span>
          </div>

          {ad.specs && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>{t('ads.detail.specs')}</h3>
              <p className={styles.specsText}>{ad.specs}</p>
            </div>
          )}

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>{t('ads.detail.seller')}</h3>
            <div className={styles.sellerCard}>
              <div className={styles.sellerAvatar}>
                {seller.profile_image ? (
                  <img src={seller.profile_image} alt="" className={styles.avatarImg} />
                ) : (
                  <FiUser className={styles.avatarIcon} aria-hidden="true" />
                )}
              </div>
              <div className={styles.sellerInfo}>
                <span className={styles.sellerName}>{seller.name || t('ads.detail.unknownSeller')}</span>
                <div className={styles.sellerLocation}>
                  <FiMapPin className={styles.smallMetaIcon} aria-hidden="true" />
                  <span>{seller.location?.label || t('ads.detail.locationNotSet')}</span>
                </div>
              </div>
            </div>
          </div>

          {contactError && (
            <div className={styles.contactError} role="alert">
              <FiAlertCircle aria-hidden="true" />
              <span>{contactError}</span>
            </div>
          )}

          <div className={styles.actions}>
            {isOwner ? (
              <>
                <p className={styles.ownerNote}>{t('ads.detail.yourAd')}</p>
                <Button to="/ads/my-ads" variant="outline" fullWidth>
                  {t('ads.detail.viewMyAds')}
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                icon={FiMessageCircle}
                fullWidth
                disabled={startingChat}
                onClick={handleContactSeller}
              >
                {startingChat ? t('ads.detail.startingChat') : t('ads.detail.contactSeller')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
