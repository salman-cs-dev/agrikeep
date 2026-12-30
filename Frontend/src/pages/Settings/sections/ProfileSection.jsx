import { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { FiUser, FiPhone, FiCamera, FiMapPin } from 'react-icons/fi'
import Avatar from '@/components/common/Avatar'
import TextField from '@/components/common/TextField'
import SelectField from '@/components/common/SelectField'
import Button from '@/components/common/Button'
import { updateProfileApi, updateLocationApi, getProfileApi } from '@/api/userApi'
import { getErrorMessage } from '@/api/axiosClient'
import { setCredentials } from '@/features/auth/authSlice'
import { PAKISTAN_CITIES } from '@/data/pakistanCities'
import shared from './settingsSection.module.css'
import styles from './ProfileSection.module.css'

const PHONE_PATTERN = /^03[0-9]{9}$/
const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']

export default function ProfileSection() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const fileInputRef = useRef(null)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    values: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      address: user?.location?.label ?? '',
    },
  })

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setServerError('')

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setServerError(t('settings.profile.imageInvalidType'))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setServerError(t('settings.profile.imageTooLarge'))
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const onSubmit = async ({ name, phone, address }) => {
    setIsSubmitting(true)
    setServerError('')
    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('phone', phone)
      if (selectedFile) formData.append('image', selectedFile)

      await updateProfileApi(formData)

      const trimmedAddress = address.trim()
      if (trimmedAddress && trimmedAddress !== (user?.location?.label ?? '')) {
        await updateLocationApi({ label: trimmedAddress })
      }

      const { data } = await getProfileApi()
      dispatch(setCredentials({ user: data.farmer }))

      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setSelectedFile(null)
      setPreviewUrl(null)
      toast.success(t('settings.profile.success'))
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={shared.card}>
      <h2 className={shared.heading}>{t('settings.profile.heading')}</h2>

      <form className={shared.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && (
          <p className={`${shared.banner} ${shared.bannerError}`} role="alert">
            {serverError}
          </p>
        )}

        <div className={styles.avatarRow}>
          <div className={styles.avatarWrap}>
            <Avatar name={user?.name} src={previewUrl ?? user?.profile_image} size={72} />
            <button
              type="button"
              className={styles.avatarButton}
              onClick={() => fileInputRef.current?.click()}
              aria-label={t('settings.profile.changePhoto')}
            >
              <FiCamera aria-hidden="true" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={styles.hiddenInput}
              onChange={handleFileChange}
            />
          </div>
          <p className={styles.avatarHint}>{t('settings.profile.changePhoto')}</p>
        </div>

        <div className={styles.readonlyField}>
          <span className={styles.readonlyLabel}>{t('settings.profile.emailLabel')}</span>
          <p className={styles.readonlyValue}>{user?.email}</p>
        </div>

        <TextField
          label={t('settings.profile.nameLabel')}
          icon={FiUser}
          type="text"
          placeholder={t('settings.profile.namePlaceholder')}
          autoComplete="name"
          error={errors.name?.message}
          {...register('name', {
            required: t('validation.nameRequired'),
            minLength: { value: 3, message: t('validation.nameMin') },
          })}
        />

        <TextField
          label={t('settings.profile.phoneLabel')}
          icon={FiPhone}
          type="tel"
          placeholder={t('settings.profile.phonePlaceholder')}
          autoComplete="tel"
          error={errors.phone?.message}
          {...register('phone', {
            required: t('validation.phoneRequired'),
            pattern: { value: PHONE_PATTERN, message: t('validation.phoneInvalid') },
          })}
        />

        <Controller
          name="address"
          control={control}
          render={({ field }) => (
            <SelectField
              label={t('settings.profile.addressLabel')}
              icon={FiMapPin}
              placeholder={t('settings.profile.addressPlaceholder')}
              options={PAKISTAN_CITIES.map((city) => ({ value: city.name, label: city.name }))}
              error={errors.address?.message}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />

        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? t('common.loading') : t('settings.profile.save')}
        </Button>
      </form>
    </section>
  )
}
