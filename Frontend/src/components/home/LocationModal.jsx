import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { FiX, FiCrosshair, FiMapPin } from 'react-icons/fi'
import { getCurrentPosition, findNearestCity } from '@/utils/geolocation'
import { PAKISTAN_CITIES } from '@/data/pakistanCities'
import SelectField from '@/components/common/SelectField'
import { updateLocationApi, getProfileApi } from '@/api/userApi'
import { getErrorMessage } from '@/api/axiosClient'
import { setCredentials } from '@/features/auth/authSlice'
import styles from './LocationModal.module.css'

/**
 * Lets the user set their one saved location: auto-detect the nearest
 * supported Pakistani city via the browser's geolocation API, or pick one
 * manually. Only the city name is ever stored — no coordinates.
 */
export default function LocationModal({ open, onClose }) {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const [selectedCity, setSelectedCity] = useState('')
  const [isLocating, setIsLocating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const handleClose = () => {
    setError('')
    setSelectedCity('')
    onClose()
  }

  useEffect(() => {
    if (!open) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') handleClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  if (!open) return null

  const refreshUser = async () => {
    const { data } = await getProfileApi()
    dispatch(setCredentials({ user: data.farmer }))
  }

  const saveCity = async (cityName) => {
    setError('')
    setIsSaving(true)
    try {
      await updateLocationApi({ label: cityName })
      await refreshUser()
      handleClose()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsSaving(false)
    }
  }

  const handleUseCurrentLocation = async () => {
    setError('')
    setIsLocating(true)
    try {
      const position = await getCurrentPosition()
      const nearest = findNearestCity(position.coords.latitude, position.coords.longitude)

      if (!nearest) {
        setError(t('home.locationModal.autoDetectError'))
        return
      }

      await saveCity(nearest.name)
    } catch (err) {
      if (err?.code === 1) {
        setError(t('home.locationModal.permissionDenied'))
      } else {
        setError(t('home.locationModal.autoDetectError'))
      }
    } finally {
      setIsLocating(false)
    }
  }

  const handleManualSave = async (event) => {
    event.preventDefault()
    if (!selectedCity) {
      setError(t('home.locationModal.manualRequired'))
      return
    }
    await saveCity(selectedCity)
  }

  return (
    <div className={styles.overlay} onClick={handleClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="location-modal-title" className={styles.title}>
            {t('home.locationModal.title')}
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
            aria-label={t('home.locationModal.close')}
          >
            <FiX aria-hidden="true" />
          </button>
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          className={styles.detectButton}
          onClick={handleUseCurrentLocation}
          disabled={isLocating || isSaving}
        >
          <FiCrosshair aria-hidden="true" />
          {isLocating ? t('common.loading') : t('home.locationModal.useCurrent')}
        </button>

        <div className={styles.divider}>
          <span>{t('common.or')}</span>
        </div>

        <form className={styles.manualForm} onSubmit={handleManualSave}>
          <div className={styles.manualRow}>
            <SelectField
              className={styles.manualField}
              label={t('home.locationModal.manualLabel')}
              icon={FiMapPin}
              placeholder={t('home.locationModal.selectPlaceholder')}
              options={PAKISTAN_CITIES.map((city) => ({ value: city.name, label: city.name }))}
              value={selectedCity}
              onChange={setSelectedCity}
            />
            <button type="submit" className={styles.saveButton} disabled={isSaving || isLocating}>
              {isSaving ? t('common.loading') : t('home.locationModal.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
