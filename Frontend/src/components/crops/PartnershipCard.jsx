import { useTranslation } from 'react-i18next'
import { FiClock, FiLogOut, FiUserMinus, FiUserPlus, FiUsers, FiX } from 'react-icons/fi'
import Avatar from '@/components/common/Avatar'
import Button from '@/components/common/Button'
import styles from './PartnershipCard.module.css'

export default function PartnershipCard({
  crop,
  onInvite,
  onRemove,
  onLeave,
  onCancelPending,
  isActionLoading = false,
}) {
  const { t } = useTranslation()
  const isPartner = crop?.role === 'partner'
  const activePartnership = crop?.partnership
  const pendingPartnership = crop?.partnershipHistory?.find(
    (item) => item.status === 'pending' && item.active,
  )
  const counterpart = isPartner ? crop?.owner : crop?.partner
  const pendingPartner = pendingPartnership?.partner
  const canInvite = !isPartner && !activePartnership && !pendingPartnership

  return (
    <section className={styles.card} aria-labelledby="crop-partnership-title">
      <div className={styles.header}>
        <div className={styles.titleWrap}>
          <span className={styles.iconCircle}>
            <FiUsers aria-hidden="true" />
          </span>
          <h2 id="crop-partnership-title" className={styles.title}>
            {t('crops.partnership.title')}
          </h2>
        </div>
        <span className={`${styles.statusBadge} ${activePartnership ? styles.statusActive : styles.statusPending}`}>
          {activePartnership
            ? t('crops.partnership.active')
            : pendingPartnership
              ? t('crops.partnership.pending')
              : t('crops.partnership.notShared')}
        </span>
      </div>

      {activePartnership ? (
        <>
          <div className={styles.profileRow}>
            <Avatar name={counterpart?.name} src={counterpart?.profile_image} size={48} />
            <div className={styles.profileInfo}>
              <p className={styles.name}>{counterpart?.name || t('crops.partnership.farmer')}</p>
              {counterpart?.email && <p className={styles.meta}>{counterpart.email}</p>}
              {counterpart?.location?.label && <p className={styles.meta}>{counterpart.location.label}</p>}
            </div>
          </div>

          <div className={styles.sharesRow}>
            <div className={styles.shareItem}>
              <span className={styles.shareLabel}>{t('crops.partnership.ownerShare')}</span>
              <span className={styles.shareValue}>{activePartnership.ownerSharePercent}%</span>
            </div>
            <div className={styles.shareItem}>
              <span className={styles.shareLabel}>{t('crops.partnership.partnerShare')}</span>
              <span className={styles.shareValue}>{activePartnership.partnerSharePercent}%</span>
            </div>
          </div>

          <p className={styles.note}>
            {isPartner ? t('crops.partnership.partnerReadOnly') : t('crops.partnership.ownerNote')}
          </p>

          {isPartner ? (
            <Button
              type="button"
              variant="outline"
              icon={FiLogOut}
              onClick={onLeave}
              disabled={isActionLoading}
            >
              {t('crops.partnership.leave')}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              icon={FiUserMinus}
              onClick={onRemove}
              disabled={isActionLoading}
            >
              {t('crops.partnership.remove')}
            </Button>
          )}
        </>
      ) : pendingPartnership ? (
        <>
          <div className={styles.profileRow}>
            <Avatar name={pendingPartner?.name} src={pendingPartner?.profile_image} size={48} />
            <div className={styles.profileInfo}>
              <p className={styles.name}>{pendingPartner?.name || t('crops.partnership.farmer')}</p>
              {pendingPartner?.email && <p className={styles.meta}>{pendingPartner.email}</p>}
              <p className={styles.pendingLine}>
                <FiClock aria-hidden="true" />
                {t('crops.partnership.pendingHint')}
              </p>
            </div>
          </div>

          <div className={styles.sharesRow}>
            <div className={styles.shareItem}>
              <span className={styles.shareLabel}>{t('crops.partnership.ownerShare')}</span>
              <span className={styles.shareValue}>{pendingPartnership.ownerSharePercent}%</span>
            </div>
            <div className={styles.shareItem}>
              <span className={styles.shareLabel}>{t('crops.partnership.partnerShare')}</span>
              <span className={styles.shareValue}>{pendingPartnership.partnerSharePercent}%</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            icon={FiX}
            onClick={onCancelPending}
            disabled={isActionLoading}
          >
            {t('crops.partnership.cancelInvite')}
          </Button>
        </>
      ) : canInvite ? (
        <div className={styles.inviteState}>
          <p className={styles.note}>{t('crops.partnership.inviteDescription')}</p>
          <Button type="button" variant="primary" icon={FiUserPlus} onClick={onInvite}>
            {t('crops.partnership.addPartner')}
          </Button>
        </div>
      ) : (
        <p className={styles.note}>{t('crops.partnership.unavailable')}</p>
      )}
    </section>
  )
}
