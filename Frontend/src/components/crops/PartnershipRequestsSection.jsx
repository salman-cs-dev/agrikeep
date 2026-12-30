import { useTranslation } from 'react-i18next'
import { FiCheck, FiInbox, FiX } from 'react-icons/fi'
import { GiSprout } from 'react-icons/gi'
import Avatar from '@/components/common/Avatar'
import Button from '@/components/common/Button'
import styles from './PartnershipRequestsSection.module.css'

export default function PartnershipRequestsSection({
  incoming = [],
  outgoing = [],
  isLoading = false,
  error = '',
  actionId = null,
  onAccept,
  onReject,
  onCancel,
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? i18n.language
  const hasRequests = incoming.length > 0 || outgoing.length > 0

  if (!error && !hasRequests) return null

  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const renderRequest = (request, direction) => {
    const isIncoming = direction === 'incoming'
    const counterpart = request.counterpart
    const isBusy = String(actionId) === String(request.id)

    return (
      <article key={`${direction}-${request.id}`} className={styles.requestCard}>
        <div className={styles.cropLine}>
          <span className={styles.cropIcon}>
            <GiSprout aria-hidden="true" />
          </span>
          <div className={styles.cropInfo}>
            <p className={styles.cropName}>{request.crop?.name || t('crops.partnership.cropFallback')}</p>
            <p className={styles.cropMeta}>
              {isIncoming
                ? t('crops.partnershipRequests.incomingFrom', {
                    name: counterpart?.name || t('crops.partnership.farmer'),
                  })
                : t('crops.partnershipRequests.outgoingTo', {
                    name: counterpart?.name || t('crops.partnership.farmer'),
                  })}
            </p>
          </div>
          <span className={styles.shareBadge}>
            {request.partnerSharePercent}% / {request.ownerSharePercent}%
          </span>
        </div>

        <div className={styles.peopleRow}>
          <Avatar name={counterpart?.name} src={counterpart?.profile_image} size={36} />
          <div className={styles.personInfo}>
            <p className={styles.personName}>{counterpart?.name || t('crops.partnership.farmer')}</p>
            <p className={styles.personMeta}>
              {counterpart?.email}
              {request.createdAt ? ` · ${formatDate(request.createdAt)}` : ''}
            </p>
          </div>
        </div>

        <div className={styles.actions}>
          {isIncoming ? (
            <>
              <Button
                type="button"
                variant="primary"
                icon={FiCheck}
                onClick={() => onAccept?.(request)}
                disabled={isBusy}
              >
                {isBusy ? t('common.loading') : t('crops.partnershipRequests.accept')}
              </Button>
              <Button
                type="button"
                variant="outline"
                icon={FiX}
                onClick={() => onReject?.(request)}
                disabled={isBusy}
              >
                {t('crops.partnershipRequests.reject')}
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              icon={FiX}
              onClick={() => onCancel?.(request)}
              disabled={isBusy}
            >
              {isBusy ? t('common.loading') : t('crops.partnershipRequests.cancel')}
            </Button>
          )}
        </div>
      </article>
    )
  }

  return (
    <section className={styles.section} aria-labelledby="partnership-requests-title">
      <div className={styles.header}>
        <span className={styles.headerIcon}>
          <FiInbox aria-hidden="true" />
        </span>
        <h2 id="partnership-requests-title" className={styles.title}>
          {t('crops.partnershipRequests.title')}
        </h2>
      </div>

      {isLoading && <p className={styles.status}>{t('crops.partnershipRequests.loading')}</p>}
      {!isLoading && error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {!isLoading && !error && (
        <div className={styles.columns}>
          {incoming.length > 0 && (
            <div className={styles.column}>
              <h3 className={styles.columnTitle}>{t('crops.partnershipRequests.incoming')}</h3>
              <div className={styles.list}>{incoming.map((request) => renderRequest(request, 'incoming'))}</div>
            </div>
          )}
          {outgoing.length > 0 && (
            <div className={styles.column}>
              <h3 className={styles.columnTitle}>{t('crops.partnershipRequests.outgoing')}</h3>
              <div className={styles.list}>{outgoing.map((request) => renderRequest(request, 'outgoing'))}</div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
