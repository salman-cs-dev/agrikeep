import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiSearch, FiUserPlus, FiX } from 'react-icons/fi'
import Avatar from '@/components/common/Avatar'
import Button from '@/components/common/Button'
import TextField from '@/components/common/TextField'
import { inviteCropPartnerApi, searchCropPartnerApi } from '@/api/cropPartnershipApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AddCropPartnerModal.module.css'

export default function AddCropPartnerModal({ open, onClose, crop, onInvited }) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [partnerShare, setPartnerShare] = useState('50')
  const [farmer, setFarmer] = useState(null)
  const [searchError, setSearchError] = useState('')
  const [formError, setFormError] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!open || !crop) return null

  const normalizedEmail = email.trim().toLowerCase()
  const numericShare = Number(partnerShare)
  const ownerShare = Number.isFinite(numericShare) ? Math.round((100 - numericShare) * 100) / 100 : 0
  const isShareValid = Number.isFinite(numericShare) && numericShare >= 0.01 && numericShare <= 99.99

  const reset = () => {
    setEmail('')
    setPartnerShare('50')
    setFarmer(null)
    setSearchError('')
    setFormError('')
    setIsSearching(false)
    setIsSubmitting(false)
  }

  const handleClose = () => {
    if (isSubmitting) return
    reset()
    onClose()
  }

  const handleEmailChange = (event) => {
    setEmail(event.target.value)
    setFarmer(null)
    setSearchError('')
    setFormError('')
  }

  const handleSearch = async () => {
    if (!normalizedEmail) {
      setSearchError(t('crops.partnerModal.emailRequired'))
      return
    }

    setIsSearching(true)
    setSearchError('')
    setFarmer(null)

    try {
      const { data } = await searchCropPartnerApi(normalizedEmail, crop.id)
      setFarmer(data.farmer)
    } catch (err) {
      setSearchError(getErrorMessage(err))
    } finally {
      setIsSearching(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!farmer) {
      setFormError(t('crops.partnerModal.searchFirst'))
      return
    }

    if (!isShareValid) {
      setFormError(t('crops.partnerModal.shareInvalid'))
      return
    }

    setIsSubmitting(true)
    setFormError('')

    try {
      const { data } = await inviteCropPartnerApi(crop.id, {
        email: farmer.email,
        partnerSharePercent: numericShare,
      })
      onInvited(data.partnership)
      reset()
      onClose()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={handleClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-crop-partner-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.headerText}>
            <h2 id="add-crop-partner-title" className={styles.title}>
              {t('crops.partnerModal.title')}
            </h2>
            <p className={styles.subtitle}>{t('crops.partnerModal.subtitle', { name: crop.name })}</p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            aria-label={t('home.locationModal.close')}
            disabled={isSubmitting}
          >
            <FiX aria-hidden="true" />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.searchRow}>
            <TextField
              label={t('crops.partnerModal.emailLabel')}
              type="email"
              placeholder={t('crops.partnerModal.emailPlaceholder')}
              value={email}
              onChange={handleEmailChange}
              error={searchError}
              autoComplete="email"
            />
            <Button
              type="button"
              variant="outline"
              icon={FiSearch}
              className={styles.searchButton}
              onClick={handleSearch}
              disabled={isSearching || isSubmitting}
            >
              {isSearching ? t('common.loading') : t('crops.partnerModal.search')}
            </Button>
          </div>

          {farmer && (
            <div className={styles.farmerCard}>
              <Avatar name={farmer.name} src={farmer.profile_image} size={44} />
              <div className={styles.farmerInfo}>
                <p className={styles.farmerName}>{farmer.name}</p>
                <p className={styles.farmerMeta}>{farmer.email}</p>
                {farmer.location?.label && (
                  <p className={styles.farmerMeta}>{farmer.location.label}</p>
                )}
              </div>
              <span className={styles.foundBadge}>{t('crops.partnerModal.found')}</span>
            </div>
          )}

          <TextField
            label={t('crops.partnerModal.shareLabel')}
            type="number"
            min="0.01"
            max="99.99"
            step="0.01"
            value={partnerShare}
            onChange={(event) => {
              setPartnerShare(event.target.value)
              setFormError('')
            }}
            error={formError}
          />

          <div className={styles.shareSummary}>
            <div>
              <span className={styles.shareLabel}>{t('crops.partnerModal.ownerShare')}</span>
              <span className={styles.shareValue}>
                {isShareValid ? ownerShare : '—'}%
              </span>
            </div>
            <div>
              <span className={styles.shareLabel}>{t('crops.partnerModal.partnerShare')}</span>
              <span className={styles.shareValue}>
                {isShareValid ? numericShare : '—'}%
              </span>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            icon={FiUserPlus}
            fullWidth
            disabled={!farmer || isSubmitting || isSearching}
          >
            {isSubmitting ? t('common.loading') : t('crops.partnerModal.submit')}
          </Button>
        </form>
      </div>
    </div>
  )
}
