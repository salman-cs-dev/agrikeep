import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import {
  FiArrowLeft,
  FiPlus,
  FiAlertCircle,
  FiFileText,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiDollarSign,
} from 'react-icons/fi'
import Seo from '@/components/common/Seo'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import AddHisabEntryModal from '@/components/dailyhisab/AddHisabEntryModal'
import AddHisabPaymentModal from '@/components/dailyhisab/AddHisabPaymentModal'
import AddHisabCycleDebtPaymentModal from '@/components/dailyhisab/AddHisabCycleDebtPaymentModal'
import EditHisabPersonModal from '@/components/dailyhisab/EditHisabPersonModal'
import Skeleton from '@/components/common/Skeleton'
import { HISAB_ICONS, DEFAULT_HISAB_ICON } from '@/data/hisabTypes'
import { getPersonDetailApi, deletePersonApi, settlePersonApi } from '@/api/hisabApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './HisabDetailPage.module.css'

export default function HisabDetailPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { personId } = useParams()
  const [person, setPerson] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false)
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false)
  const [payingCycle, setPayingCycle] = useState(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [isSettleOpen, setIsSettleOpen] = useState(false)
  const [isSettling, setIsSettling] = useState(false)
  const [settleError, setSettleError] = useState('')

  useEffect(() => {
    let isMounted = true

    getPersonDetailApi(personId)
      .then(({ data }) => {
        if (isMounted) setPerson(data.person)
      })
      .catch((err) => {
        if (!isMounted) return
        if (err?.response?.status === 404) {
          setNotFound(true)
        } else {
          setError(getErrorMessage(err))
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [personId])

  if (isLoading) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.header}>
            <Link
              to="/calculator"
              className={styles.backButton}
              aria-label={t('calculator.detail.backToCalculator')}
            >
              <FiArrowLeft aria-hidden="true" />
            </Link>
            <Skeleton circle width="1.9rem" height="1.9rem" />
            <Skeleton width="9rem" height="1.2rem" />
          </div>

          <div className={styles.statsCard}>
            {[0, 1, 2, 3].map((item) => (
              <div className={styles.statItem} key={item}>
                <Skeleton width="4.5rem" height="0.7rem" />
                <Skeleton width="4rem" height="1rem" />
              </div>
            ))}
          </div>

          <div className={styles.tableCard}>
            <Skeleton width="9rem" height="1rem" />
            {[0, 1, 2, 3].map((row) => (
              <div key={row} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                <Skeleton width="30%" height="0.85rem" />
                <Skeleton width="20%" height="0.85rem" />
                <Skeleton width="20%" height="0.85rem" />
                <Skeleton width="20%" height="0.85rem" />
              </div>
            ))}
          </div>
        </div>
      </main>
    )
  }

  if (notFound || error || !person) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <EmptyState
            icon={FiAlertCircle}
            title={error || t('calculator.detail.notFound')}
            description={!error ? t('calculator.detail.notFoundDescription') : undefined}
            actionLabel={t('calculator.detail.backToCalculator')}
            actionTo="/calculator"
          />
        </div>
      </main>
    )
  }

  const handleDeleteConfirm = async () => {
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deletePersonApi(person.id)
      navigate(`/calculator/${person.type._id}`)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
      setIsDeleting(false)
    }
  }

  const handleSettleConfirm = async () => {
    setIsSettling(true)
    setSettleError('')
    try {
      const { data } = await settlePersonApi(person.id)
      setPerson(data.person)
      setIsSettleOpen(false)
    } catch (err) {
      setSettleError(getErrorMessage(err))
    } finally {
      setIsSettling(false)
    }
  }

  const Icon = HISAB_ICONS[person.type.icon] ?? DEFAULT_HISAB_ICON
  const currency = t('mandi.currency')
  const locale = i18n.resolvedLanguage ?? i18n.language
  const sortedEntries = [...person.entries].sort((a, b) => (a.date < b.date ? 1 : -1))
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' })

  return (
    <>
      <Seo
        title={person.name}
        description={person.type.name}
        path={`/calculator/${person.type._id}/${person.id}`}
      />
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.header}>
            <Link
              to={`/calculator/${person.type._id}`}
              className={styles.backButton}
              aria-label={person.type.name}
            >
              <FiArrowLeft aria-hidden="true" />
            </Link>
            <span className={styles.headerIcon}>
              <Icon aria-hidden="true" />
            </span>
            <h1 className={styles.title}>{person.name}</h1>

            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.iconButton}
                onClick={() => setIsEditOpen(true)}
                aria-label={t('calculator.card.editLabel')}
              >
                <FiEdit2 aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                onClick={() => setIsDeleteOpen(true)}
                aria-label={t('calculator.card.deleteLabel')}
              >
                <FiTrash2 aria-hidden="true" />
              </button>
            </div>

            <div className={styles.actionsGroup}>
              <Button
                variant="outline"
                icon={FiCheckCircle}
                className={styles.settleButton}
                onClick={() => setIsSettleOpen(true)}
              >
                {t('calculator.detail.paymentDone')}
              </Button>
              {person.remainingAmount > 0 && (
                <Button
                  variant="outline"
                  icon={FiDollarSign}
                  className={styles.settleButton}
                  onClick={() => setIsAddPaymentOpen(true)}
                >
                  {t('calculator.paymentModal.addButton')}
                </Button>
              )}
              <Button
                variant="primary"
                icon={FiPlus}
                className={styles.addButton}
                onClick={() => setIsAddEntryOpen(true)}
              >
                {t('calculator.entryModal.addButton')}
              </Button>
            </div>
          </div>

          <div className={styles.statsCard}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>{t('calculator.detail.typeLabel')}</span>
              <span className={styles.statValue}>{person.type.name}</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>{t('calculator.detail.rateLabel')}</span>
              <span className={styles.statValue}>
                {currency} {person.rate} / {person.type.unit}
              </span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>{t('calculator.detail.paymentPaidLabel')}</span>
              <span className={styles.statValue}>
                {currency} {person.totalPaid.toLocaleString()}
              </span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>{t('calculator.detail.paymentRemainingLabel')}</span>
              <span className={`${styles.statValue} ${person.remainingAmount > 0 ? styles.statValueDue : ''}`}>
                {currency} {person.remainingAmount.toLocaleString()}
              </span>
            </div>
          </div>

          {person.cycleLengthDays && (
            <div className={styles.cycleCard}>
              <div>
                <p className={styles.cycleTitle}>
                  {t('calculator.cycles.statusTitle', { days: person.cycleLengthDays })}
                </p>
                <p className={styles.cycleSubtitle}>
                  {t('calculator.cycles.endsOn', { date: formatDate(person.cycleEndDate) })}
                </p>
              </div>
            </div>
          )}

          {person.previousCycles.length > 0 && (
            <div className={styles.tableCard}>
              <h2 className={styles.sectionTitle}>{t('calculator.cycles.historyTitle')}</h2>

              <div className={styles.cycleHistoryList}>
                {person.previousCycles.map((cycle) => (
                  <div key={cycle.id} className={styles.cycleHistoryRow}>
                    <div>
                      <p className={styles.cycleHistoryRange}>
                        {formatDate(cycle.startDate)} — {formatDate(cycle.endDate)}
                      </p>
                      <p className={styles.cycleHistoryTotals}>
                        {t('calculator.cycles.totalLabel')}: {currency} {cycle.totalAmount.toLocaleString()} ·{' '}
                        {t('calculator.cycles.paidLabel')}:{' '}
                        {currency} {(cycle.paidDuringCycle + cycle.debtPaid).toLocaleString()}
                      </p>
                    </div>
                    <div className={styles.cycleHistoryAction}>
                      <span
                        className={`${styles.cycleHistoryDue} ${cycle.debtRemaining > 0 ? styles.cycleHistoryDueOutstanding : ''}`}
                      >
                        {currency} {cycle.debtRemaining.toLocaleString()}
                      </span>
                      {cycle.debtRemaining > 0 && (
                        <button
                          type="button"
                          className={styles.cycleHistoryButton}
                          onClick={() => setPayingCycle(cycle)}
                        >
                          {t('calculator.paymentModal.addButton')}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={styles.tableCard}>
            <h2 className={styles.sectionTitle}>{t('calculator.detail.tableHeading')}</h2>

            {sortedEntries.length === 0 ? (
              <EmptyState
                icon={FiFileText}
                title={t('calculator.detail.noEntriesTitle')}
                description={t('calculator.detail.noEntriesDescription')}
                actionLabel={t('calculator.entryModal.addButton')}
                onAction={() => setIsAddEntryOpen(true)}
              />
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>{t('calculator.detail.dateColumn')}</th>
                      <th>{person.type.unit}</th>
                      <th>{t('calculator.detail.rateColumn')}</th>
                      <th>{t('calculator.detail.totalColumn')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedEntries.map((entry, index) => (
                      <tr key={`${entry.date}-${index}`}>
                        <td>{formatDate(entry.date)}</td>
                        <td>{entry.quantity}</td>
                        <td>
                          {currency} {person.rate}
                        </td>
                        <td>
                          {currency} {(entry.quantity * person.rate).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3}>{t('calculator.detail.grandTotal')}</td>
                      <td>
                        {currency} {person.totalAmount.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      <AddHisabEntryModal
        open={isAddEntryOpen}
        onClose={() => setIsAddEntryOpen(false)}
        person={person}
        onSaved={(updatedPerson) => {
          setPerson(updatedPerson)
          toast.success(t('calculator.toast.entryAdded'))
        }}
      />

      <AddHisabPaymentModal
        open={isAddPaymentOpen}
        onClose={() => setIsAddPaymentOpen(false)}
        person={person}
        onSaved={setPerson}
      />

      <AddHisabCycleDebtPaymentModal
        open={Boolean(payingCycle)}
        onClose={() => setPayingCycle(null)}
        personId={person.id}
        cycle={payingCycle}
        onSaved={setPerson}
      />

      <EditHisabPersonModal
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        person={person}
        hisabType={person.type}
        onUpdated={setPerson}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        title={t('calculator.deleteModal.title')}
        message={t('calculator.deleteModal.message', { name: person.name })}
        confirmLabel={t('calculator.deleteModal.confirm')}
        danger
        isSubmitting={isDeleting}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onClose={() => {
          if (!isDeleting) {
            setIsDeleteOpen(false)
            setDeleteError('')
          }
        }}
      />

      <ConfirmDialog
        open={isSettleOpen}
        title={t('calculator.settleModal.title')}
        message={t('calculator.settleModal.message', { name: person.name })}
        confirmLabel={t('calculator.settleModal.confirm')}
        danger
        isSubmitting={isSettling}
        error={settleError}
        onConfirm={handleSettleConfirm}
        onClose={() => {
          if (!isSettling) {
            setIsSettleOpen(false)
            setSettleError('')
          }
        }}
      />
    </>
  )
}
