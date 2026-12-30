import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import {
  FiArrowLeft,
  FiPlus,
  FiAlertCircle,
  FiEdit2,
  FiTrash2,
  FiDollarSign,
  FiMenu,
  FiX,
  FiGrid,
  FiUserPlus,
  FiList,
  FiUsers,
  FiClock,
  FiBarChart2,
} from 'react-icons/fi'
import { GiWheat, GiCottonFlower, GiBowlOfRice, GiCorn, GiSprout } from 'react-icons/gi'
import Seo from '@/components/common/Seo'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import ExpenseBarChart from '@/components/crops/ExpenseBarChart'
import AddExpenseModal from '@/components/crops/AddExpenseModal'
import EditCropModal from '@/components/crops/EditCropModal'
import AddCropSaleModal from '@/components/crops/AddCropSaleModal'
import AddSalePaymentModal from '@/components/crops/AddSalePaymentModal'
import AddCropPartnerModal from '@/components/crops/AddCropPartnerModal'
import PartnershipCard from '@/components/crops/PartnershipCard'
import CropSaleCard from '@/components/crops/CropSaleCard'
import CropSaleReceipt from '@/components/crops/CropSaleReceipt'
import Skeleton from '@/components/common/Skeleton'
import { getCropDetailApi, deleteCropApi } from '@/api/cropsApi'
import {
  cancelPartnershipRequestApi,
  leaveCropPartnershipApi,
  removeCropPartnerApi,
} from '@/api/cropPartnershipApi'
import { getErrorMessage } from '@/api/axiosClient'
import useCropRealtime from '@/hooks/useCropRealtime'
import styles from './CropDetailPage.module.css'

const CROP_ICONS = {
  wheat: GiWheat,
  cotton: GiCottonFlower,
  rice: GiBowlOfRice,
  maize: GiCorn,
}

const NAV_ITEMS = [
  { id: 'dashboard', labelKey: 'crops.detail.navDashboard', Icon: FiGrid },
  { id: 'partner', labelKey: 'crops.detail.navPartner', Icon: FiUserPlus },
  { id: 'expenses', labelKey: 'crops.detail.navExpenses', Icon: FiList },
  { id: 'sales', labelKey: 'crops.detail.navSales', Icon: FiDollarSign },
]

export default function CropDetailPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const { cropId } = useParams()
  const [crop, setCrop] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [activeView, setActiveView] = useState('dashboard')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false)
  const [printingSale, setPrintingSale] = useState(null)
  const [payingSale, setPayingSale] = useState(null)
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false)
  const [partnershipConfirm, setPartnershipConfirm] = useState(null)
  const [isPartnershipActionLoading, setIsPartnershipActionLoading] = useState(false)
  const [partnershipActionError, setPartnershipActionError] = useState('')

  const loadCrop = useCallback(
    async ({ showLoader = false } = {}) => {
      if (showLoader) setIsLoading(true)
      try {
        const { data } = await getCropDetailApi(cropId)
        setCrop(data.crop)
        setNotFound(false)
        setError('')
      } catch (err) {
        if (err?.response?.status === 404) {
          setNotFound(true)
        } else {
          setError(getErrorMessage(err))
        }
      } finally {
        if (showLoader) setIsLoading(false)
      }
    },
    [cropId],
  )

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCrop({ showLoader: true })
  }, [loadCrop])

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)')
    const handleDesktop = (event) => {
      if (event.matches) setIsMenuOpen(false)
    }

    desktopQuery.addEventListener('change', handleDesktop)
    return () => desktopQuery.removeEventListener('change', handleDesktop)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  const handleRealtimeEvent = useCallback(
    (payload) => {
      if (payload?.cropId && String(payload.cropId) !== String(cropId)) return

      if (
        crop?.role === 'partner' &&
        ['removed', 'left', 'crop_deleted'].includes(payload?.reason)
      ) {
        navigate('/crops')
        return
      }

      loadCrop()
    },
    [cropId, crop?.role, loadCrop, navigate],
  )

  useCropRealtime(true, handleRealtimeEvent)

  useEffect(() => {
    if (!printingSale) return undefined

    window.print()

    const handleAfterPrint = () => setPrintingSale(null)
    window.addEventListener('afterprint', handleAfterPrint)
    return () => window.removeEventListener('afterprint', handleAfterPrint)
  }, [printingSale])

  if (isLoading) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingShell}>
          <Skeleton width="100%" height="3.75rem" radius="16px" />
          <div className={styles.loadingCards}>
            <Skeleton width="100%" height="7.5rem" radius="18px" />
            <Skeleton width="100%" height="7.5rem" radius="18px" />
            <Skeleton width="100%" height="7.5rem" radius="18px" />
          </div>
          <Skeleton width="100%" height="18rem" radius="18px" />
        </div>
      </main>
    )
  }

  if (notFound || error || !crop) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingShell}>
          <EmptyState
            icon={FiAlertCircle}
            title={error || t('crops.detail.notFound')}
            description={!error ? t('crops.detail.notFoundDescription') : undefined}
            actionLabel={t('crops.detail.backToCrops')}
            actionTo="/crops"
          />
        </div>
      </main>
    )
  }

  const handleViewChange = (view) => {
    setActiveView(view)
    setIsMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteConfirm = async () => {
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deleteCropApi(crop.id)
      navigate('/crops')
    } catch (err) {
      setDeleteError(getErrorMessage(err))
      setIsDeleting(false)
    }
  }

  const pendingInvite = crop.partnershipHistory?.find(
    (item) => item.status === 'pending' && item.active,
  )

  const handlePartnerInvited = async () => {
    toast.success(t('crops.partnership.inviteSent'))
    await loadCrop()
  }

  const handleCancelPending = async () => {
    if (!pendingInvite) return
    setIsPartnershipActionLoading(true)
    setPartnershipActionError('')
    try {
      await cancelPartnershipRequestApi(pendingInvite.id)
      toast.info(t('crops.partnership.inviteCancelled'))
      await loadCrop()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsPartnershipActionLoading(false)
    }
  }

  const handlePartnershipConfirm = async () => {
    if (!partnershipConfirm) return
    setIsPartnershipActionLoading(true)
    setPartnershipActionError('')
    try {
      if (partnershipConfirm === 'remove') {
        await removeCropPartnerApi(crop.id)
        toast.success(t('crops.partnership.removedToast'))
        await loadCrop()
      } else {
        await leaveCropPartnershipApi(crop.id)
        toast.success(t('crops.partnership.leftToast'))
        navigate('/crops')
      }
      setPartnershipConfirm(null)
    } catch (err) {
      setPartnershipActionError(getErrorMessage(err))
    } finally {
      setIsPartnershipActionLoading(false)
    }
  }

  const Icon = CROP_ICONS[crop.icon] ?? GiSprout
  const currency = t('mandi.currency')
  const locale = i18n.resolvedLanguage ?? i18n.language
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString(locale, { month: 'short', day: 'numeric' })
  const formatMoney = (value) => Number(value || 0).toLocaleString()

  const expenses = crop.expenses ?? []
  const sales = crop.sales ?? []
  const activePartnership = crop.partnership
  const counterpart = crop.role === 'partner' ? crop.owner : crop.partner
  const partnerName = activePartnership ? counterpart?.name || '0' : '0'
  const partnerHint = activePartnership
    ? t('crops.detail.partnerShareHint', {
        percent: activePartnership.partnerSharePercent,
      })
    : pendingInvite
      ? t('crops.detail.partnerPending')
      : t('crops.detail.noPartner')
  const pendingSales = sales.filter((sale) => Number(sale.amountPending) > 0)
  const pendingSalesAmount = pendingSales.reduce(
    (total, sale) => total + Number(sale.amountPending || 0),
    0,
  )
  const budgetUsedPercent = crop.budgetUsedPercent
  const donutPercent = Math.min(
    100,
    Math.max(0, Number(budgetUsedPercent) || 0),
  )
  const activeNav = NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0]
  const activeLabel = t(activeNav.labelKey)

  return (
    <>
      <Seo
        title={t('crops.detail.pageTitle', { name: crop.name })}
        description={t('crops.detail.pageTitle', { name: crop.name })}
        path={`/crops/${crop.id}`}
      />

      <main className={styles.page}>
        <div className={styles.mobileNav}>
          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setIsMenuOpen(true)}
            aria-label={t('crops.detail.openNavigation')}
            aria-expanded={isMenuOpen}
            aria-controls="crop-navigation-drawer"
          >
            <FiMenu aria-hidden="true" />
          </button>
          <h1 className={styles.mobileTitle}>{activeLabel}</h1>
          {crop.canManage && (
            <Button
              variant="primary"
              icon={FiPlus}
              className={styles.mobileAddButton}
              onClick={() => setIsAddExpenseOpen(true)}
            >
              {t('crops.expenseModal.addButton')}
            </Button>
          )}
        </div>

        <div className={styles.shell}>
          <aside className={styles.sidebar}>
            <nav className={styles.sideNav} aria-label={t('crops.detail.navigationLabel')}>
              {NAV_ITEMS.map(({ id, labelKey, Icon: NavIcon }) => (
                <button
                  key={id}
                  type="button"
                  className={`${styles.navButton} ${
                    activeView === id ? styles.navButtonActive : ''
                  }`}
                  onClick={() => handleViewChange(id)}
                  aria-current={activeView === id ? 'page' : undefined}
                >
                  <NavIcon aria-hidden="true" />
                  <span>{t(labelKey)}</span>
                </button>
              ))}
            </nav>
          </aside>

          <div className={styles.main}>
            <header className={styles.cropHeader}>
              <Link
                to="/crops"
                className={styles.backButton}
                aria-label={t('crops.detail.backToCrops')}
              >
                <FiArrowLeft aria-hidden="true" />
              </Link>
              <span className={styles.headerIcon}>
                <Icon aria-hidden="true" />
              </span>
              <h2 className={styles.title}>{t('crops.detail.pageTitle', { name: crop.name })}</h2>

              {crop.canManage && (
                <div className={styles.headerActions}>
                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={() => setIsEditOpen(true)}
                    aria-label={t('crops.card.editLabel')}
                  >
                    <FiEdit2 aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                    onClick={() => setIsDeleteOpen(true)}
                    aria-label={t('crops.card.deleteLabel')}
                  >
                    <FiTrash2 aria-hidden="true" />
                  </button>
                </div>
              )}
            </header>

            <div className={styles.viewHeader}>
              <div className={styles.viewHeading}>
                <h2 className={styles.viewTitle}>{activeLabel}</h2>
                {activeView === 'dashboard' && (
                  <p className={styles.viewDescription}>
                    {t('crops.detail.dashboardDescription')}
                  </p>
                )}
              </div>
              {activeView === 'dashboard' && crop.canManage && (
                <Button
                  variant="primary"
                  icon={FiPlus}
                  className={styles.addExpenseButton}
                  onClick={() => setIsAddExpenseOpen(true)}
                >
                  {t('crops.expenseModal.addButton')}
                </Button>
              )}
            </div>

            {activeView === 'dashboard' && (
              <div className={styles.viewContent}>
                <div className={styles.summaryGrid}>
                  <article className={`${styles.summaryCard} ${styles.summaryExpenses}`}>
                    <p className={styles.summaryLabel}>
                      {t('crops.detail.summaryTotalExpenses')}
                    </p>
                    <div className={styles.summaryBody}>
                      <div className={styles.summaryText}>
                        <p className={styles.summaryValue}>
                          {currency} {formatMoney(crop.totalExpenses)}
                        </p>
                        <p className={styles.summaryHint}>
                          {budgetUsedPercent !== null
                            ? t('crops.detail.ofBudget', { percent: budgetUsedPercent })
                            : t('crops.detail.noBudget')}
                        </p>
                      </div>
                      <span
                        className={styles.progressDonut}
                        style={{ '--progress': `${donutPercent}%` }}
                        aria-hidden="true"
                      >
                        <FiBarChart2 />
                      </span>
                    </div>
                  </article>

                  <article className={`${styles.summaryCard} ${styles.summaryPartner}`}>
                    <p className={styles.summaryLabel}>
                      {t('crops.detail.summaryCropPartner')}
                    </p>
                    <div className={styles.summaryBody}>
                      <div className={styles.summaryText}>
                        <p className={`${styles.summaryValue} ${styles.summaryValueName}`}>
                          {partnerName}
                        </p>
                        <p className={styles.summaryHint}>{partnerHint}</p>
                      </div>
                      <span className={styles.summaryIcon} aria-hidden="true">
                        <FiUsers />
                      </span>
                    </div>
                  </article>

                  <article className={`${styles.summaryCard} ${styles.summaryPending}`}>
                    <p className={styles.summaryLabel}>
                      {t('crops.detail.summaryPendingPayments')}
                    </p>
                    <div className={styles.summaryBody}>
                      <div className={styles.summaryText}>
                        <p className={styles.summaryValue}>
                          {currency} {formatMoney(pendingSalesAmount)}
                        </p>
                        <p className={styles.summaryHint}>
                          {pendingSales.length > 0
                            ? t('crops.detail.unpaidSales', {
                                count: pendingSales.length,
                              })
                            : t('crops.detail.noPendingPayments')}
                        </p>
                      </div>
                      <span
                        className={`${styles.summaryIcon} ${styles.summaryIconPending}`}
                        aria-hidden="true"
                      >
                        <FiClock />
                      </span>
                    </div>
                  </article>
                </div>

                <section className={styles.panel}>
                  <div className={styles.panelHeader}>
                    <div>
                      <h3 className={styles.panelTitle}>
                        {t('crops.detail.expenseCategories')}
                      </h3>
                    </div>
                    {expenses.length > 0 && (
                      <button
                        type="button"
                        className={styles.textButton}
                        onClick={() => handleViewChange('expenses')}
                      >
                        {t('crops.detail.viewAll')}
                      </button>
                    )}
                  </div>

                  {crop.expenseBreakdown?.length > 0 ? (
                    <ExpenseBarChart data={crop.expenseBreakdown} currency={currency} />
                  ) : (
                    <p className={styles.emptyText}>{t('crops.detail.expensesEmpty')}</p>
                  )}
                </section>
              </div>
            )}

            {activeView === 'partner' && (
              <div className={styles.partnerView}>
                <p className={styles.sectionLead}>{t('crops.detail.partnerDescription')}</p>
                <PartnershipCard
                  crop={crop}
                  onInvite={() => setIsPartnerModalOpen(true)}
                  onRemove={() => {
                    setPartnershipActionError('')
                    setPartnershipConfirm('remove')
                  }}
                  onLeave={() => {
                    setPartnershipActionError('')
                    setPartnershipConfirm('leave')
                  }}
                  onCancelPending={handleCancelPending}
                  isActionLoading={isPartnershipActionLoading}
                />
              </div>
            )}

            {activeView === 'expenses' && (
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h3 className={styles.panelTitle}>{t('crops.detail.allExpenses')}</h3>
                    <p className={styles.panelSubtitle}>
                      {t('crops.detail.expensesDescription')}
                    </p>
                  </div>
                  <p className={styles.panelTotal}>
                    {currency} {formatMoney(crop.totalExpenses)}
                  </p>
                </div>

                {activePartnership && (
                  <div className={styles.shareChips}>
                    <span className={styles.shareChip}>
                      {t('crops.partnership.ownerShare')}: {currency}{' '}
                      {formatMoney(crop.ownerExpenseShare)}
                    </span>
                    <span className={styles.shareChip}>
                      {t('crops.partnership.partnerShare')}: {currency}{' '}
                      {formatMoney(crop.partnerExpenseShare)}
                    </span>
                  </div>
                )}

                {expenses.length === 0 ? (
                  <p className={styles.emptyText}>{t('crops.detail.expensesEmpty')}</p>
                ) : (
                  <div className={styles.expenseList}>
                    {expenses.map((expense, index) => {
                      const payerName = crop.participants?.[expense.paidBy]?.name
                      return (
                        <div key={index} className={styles.expenseRow}>
                          <div className={styles.expenseInfo}>
                            <p className={styles.expenseCategory}>{expense.category}</p>
                            <p className={styles.expenseDate}>
                              {formatDate(expense.date)}
                              {payerName ? ` \u00b7 ${payerName}` : ''}
                            </p>
                            {activePartnership && (
                              <p className={styles.expenseSplit}>
                                {t('crops.partnership.ownerShort')} {currency}{' '}
                                {formatMoney(expense.ownerShare)} {'\u00b7'}{' '}
                                {t('crops.partnership.partnerShort')} {currency}{' '}
                                {formatMoney(expense.partnerShare)}
                              </p>
                            )}
                          </div>
                          <p className={styles.expenseAmount}>
                            {currency} {formatMoney(expense.amount)}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )}

            {activeView === 'sales' && (
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h3 className={styles.panelTitle}>{t('crops.detail.salesTitle')}</h3>
                    <p className={styles.panelSubtitle}>
                      {t('crops.detail.salesDescription')}
                    </p>
                  </div>
                  {crop.canManage && (
                    <Button
                      variant="primary"
                      icon={FiDollarSign}
                      className={styles.panelAction}
                      onClick={() => setIsSaleModalOpen(true)}
                    >
                      {t('crops.saleModal.addButton')}
                    </Button>
                  )}
                </div>

                {sales.length === 0 ? (
                  <p className={styles.emptyText}>{t('crops.detail.salesEmpty')}</p>
                ) : (
                  <div className={styles.salesGrid}>
                    {sales.map((sale) => (
                      <CropSaleCard
                        key={sale.id}
                        sale={sale}
                        locale={locale}
                        canManage={crop.canManage}
                        onPrint={setPrintingSale}
                        onRecordPayment={setPayingSale}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        {isMenuOpen && (
          <div className={styles.drawerRoot}>
            <div
              className={styles.drawerBackdrop}
              onClick={() => setIsMenuOpen(false)}
              aria-hidden="true"
            />
            <aside
              id="crop-navigation-drawer"
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-label={t('crops.detail.navigationLabel')}
            >
              <div className={styles.drawerHeader}>
                <span className={styles.drawerCrop}>
                  <Icon aria-hidden="true" />
                  <span className={styles.drawerCropName}>{crop.name}</span>
                </span>
                <button
                  type="button"
                  className={styles.drawerClose}
                  onClick={() => setIsMenuOpen(false)}
                  aria-label={t('crops.detail.closeNavigation')}
                  autoFocus
                >
                  <FiX aria-hidden="true" />
                </button>
              </div>

              <nav className={styles.drawerNav}>
                {NAV_ITEMS.map(({ id, labelKey, Icon: NavIcon }) => (
                  <button
                    key={id}
                    type="button"
                    className={`${styles.drawerNavButton} ${
                      activeView === id ? styles.drawerNavButtonActive : ''
                    }`}
                    onClick={() => handleViewChange(id)}
                    aria-current={activeView === id ? 'page' : undefined}
                  >
                    <NavIcon aria-hidden="true" />
                    <span>{t(labelKey)}</span>
                  </button>
                ))}
              </nav>
            </aside>
          </div>
        )}
      </main>

      <div className="print-only">
        <CropSaleReceipt sale={printingSale} crop={crop} seller={crop.owner ?? user} />
      </div>

      <AddExpenseModal
        open={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        crop={crop}
        onSaved={setCrop}
      />

      <EditCropModal
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        crop={crop}
        onUpdated={setCrop}
      />

      <AddCropSaleModal
        open={isSaleModalOpen}
        onClose={() => setIsSaleModalOpen(false)}
        crop={crop}
        onSaved={setCrop}
      />

      <AddSalePaymentModal
        open={Boolean(payingSale)}
        onClose={() => setPayingSale(null)}
        crop={crop}
        sale={payingSale}
        onSaved={setCrop}
      />

      <AddCropPartnerModal
        open={isPartnerModalOpen}
        onClose={() => setIsPartnerModalOpen(false)}
        crop={crop}
        onInvited={handlePartnerInvited}
      />

      <ConfirmDialog
        open={Boolean(partnershipConfirm)}
        title={
          partnershipConfirm === 'remove'
            ? t('crops.partnership.removeTitle')
            : t('crops.partnership.leaveTitle')
        }
        message={
          partnershipConfirm === 'remove'
            ? t('crops.partnership.removeMessage', { name: crop.partner?.name || '' })
            : t('crops.partnership.leaveMessage', { name: crop.name })
        }
        confirmLabel={
          partnershipConfirm === 'remove'
            ? t('crops.partnership.removeConfirm')
            : t('crops.partnership.leaveConfirm')
        }
        danger={partnershipConfirm === 'remove'}
        isSubmitting={isPartnershipActionLoading}
        error={partnershipActionError}
        onConfirm={handlePartnershipConfirm}
        onClose={() => {
          if (!isPartnershipActionLoading) {
            setPartnershipConfirm(null)
            setPartnershipActionError('')
          }
        }}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        title={t('crops.deleteModal.title')}
        message={t('crops.deleteModal.message', { name: crop.name })}
        confirmLabel={t('crops.deleteModal.confirm')}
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
    </>
  )
}
