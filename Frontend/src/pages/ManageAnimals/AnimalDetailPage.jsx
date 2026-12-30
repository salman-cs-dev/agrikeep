import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import {
  FiArrowLeft,
  FiAlertCircle,
  FiEdit2,
  FiTrash2,
  FiPlus,
  FiCalendar,
  FiClock,
  FiBarChart2,
  FiMenu,
  FiX,
  FiGrid,
  FiList,
} from 'react-icons/fi'
import { GiPawPrint } from 'react-icons/gi'
import { ANIMAL_ICONS } from '@/data/animalTheme'
import Seo from '@/components/common/Seo'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EditAnimalModal from '@/components/animals/EditAnimalModal'
import BreedingDateModal from '@/components/animals/BreedingDateModal'
import AddAnimalExpenseModal from '@/components/animals/AddAnimalExpenseModal'
import AnimalExpenseBarChart from '@/components/animals/AnimalExpenseBarChart'
import Skeleton from '@/components/common/Skeleton'
import {
  getAnimalDetailApi,
  deleteAnimalApi,
  clearAnimalBreedingDateApi,
} from '@/api/animalsApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './AnimalDetailPage.module.css'

const NAV_ITEMS = [
  { id: 'dashboard', labelKey: 'animals.detail.navDashboard', Icon: FiGrid },
  { id: 'expenses', labelKey: 'animals.detail.navExpenses', Icon: FiList },
  { id: 'breeding', labelKey: 'animals.detail.navBreeding', Icon: FiCalendar },
]

export default function AnimalDetailPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { animalId } = useParams()
  const hasValidAnimalId = Boolean(animalId) && animalId !== 'undefined' && animalId !== 'null'
  const [animal, setAnimal] = useState(null)
  const [isLoading, setIsLoading] = useState(hasValidAnimalId)
  const [notFound, setNotFound] = useState(!hasValidAnimalId)
  const [error, setError] = useState('')
  const [activeView, setActiveView] = useState('dashboard')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [isBreedingModalOpen, setIsBreedingModalOpen] = useState(false)
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false)
  const [isClearBreedingOpen, setIsClearBreedingOpen] = useState(false)
  const [isClearingBreeding, setIsClearingBreeding] = useState(false)
  const [clearBreedingError, setClearBreedingError] = useState('')

  useEffect(() => {
    if (!hasValidAnimalId) return undefined

    let isMounted = true

    getAnimalDetailApi(animalId)
      .then(({ data }) => {
        if (isMounted) setAnimal(data.animal)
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
  }, [animalId, hasValidAnimalId])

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

  if (notFound || error || !animal) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingShell}>
          <EmptyState
            icon={FiAlertCircle}
            title={error || t('animals.detail.notFound')}
            description={!error ? t('animals.detail.notFoundDescription') : undefined}
            actionLabel={t('animals.detail.backToAnimals')}
            actionTo="/manage-animals"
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
      await deleteAnimalApi(animal._id)
      navigate('/manage-animals')
    } catch (err) {
      setDeleteError(getErrorMessage(err))
      setIsDeleting(false)
    }
  }

  const handleClearBreeding = async () => {
    setIsClearingBreeding(true)
    setClearBreedingError('')
    try {
      const { data } = await clearAnimalBreedingDateApi(animal._id)
      setAnimal(data.animal)
      setIsClearBreedingOpen(false)
      toast.success(t('animals.breedingModal.clearedToast'))
    } catch (err) {
      setClearBreedingError(getErrorMessage(err))
    } finally {
      setIsClearingBreeding(false)
    }
  }

  const Icon = ANIMAL_ICONS[animal.icon] ?? GiPawPrint
  const currency = t('mandi.currency')
  const locale = i18n.resolvedLanguage ?? i18n.language
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  const formatMoney = (value) => Number(value || 0).toLocaleString()

  const expenses = animal.expenses ?? []
  const expenseBreakdown = animal.expenseBreakdown ?? []
  const totalExpenses = animal.totalExpenses ?? 0
  const breedingDate = animal.breedingDate
  const expectedDeliveryDate = animal.expectedDeliveryDate
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const expectedStart = expectedDeliveryDate ? new Date(expectedDeliveryDate) : null
  if (expectedStart) expectedStart.setHours(0, 0, 0, 0)
  const daysToDelivery = expectedStart
    ? Math.round((expectedStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24))
    : null

  const expectedHint = !breedingDate
    ? t('animals.detail.noExpectedDate')
    : !expectedDeliveryDate
      ? t('animals.dates.notAvailable')
      : daysToDelivery > 0
        ? t('animals.detail.dueIn', { count: daysToDelivery })
        : daysToDelivery === 0
          ? t('animals.detail.dueToday')
          : t('animals.detail.overdue', { count: Math.abs(daysToDelivery) })

  const activeNav = NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0]
  const activeLabel = t(activeNav.labelKey)

  return (
    <>
      <Seo
        title={t('animals.detail.pageTitle', { name: animal.name })}
        description={t('animals.detail.pageTitle', { name: animal.name })}
        path={`/manage-animals/${animal._id}`}
      />

      <main className={styles.page}>
        <div className={styles.mobileNav}>
          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setIsMenuOpen(true)}
            aria-label={t('animals.detail.openNavigation')}
            aria-expanded={isMenuOpen}
            aria-controls="animal-navigation-drawer"
          >
            <FiMenu aria-hidden="true" />
          </button>
          <h1 className={styles.mobileTitle}>{activeLabel}</h1>
          <Button
            variant="primary"
            icon={FiPlus}
            className={styles.mobileAddButton}
            onClick={() => setIsExpenseModalOpen(true)}
          >
            {t('animals.expenseModal.addButton')}
          </Button>
        </div>

        <div className={styles.shell}>
          <aside className={styles.sidebar}>
            <nav className={styles.sideNav} aria-label={t('animals.detail.navigationLabel')}>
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
            <header className={styles.animalHeader}>
              <Link
                to="/manage-animals"
                className={styles.backButton}
                aria-label={t('animals.detail.backToAnimals')}
              >
                <FiArrowLeft aria-hidden="true" />
              </Link>
              <span className={styles.headerIcon}>
                <Icon aria-hidden="true" />
              </span>
              <h2 className={styles.title}>{t('animals.detail.pageTitle', { name: animal.name })}</h2>
              <span className={styles.typeBadge}>{t(`animals.types.${animal.type}`)}</span>

              <div className={styles.headerActions}>
                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={() => setIsEditOpen(true)}
                  aria-label={t('animals.card.editLabel')}
                >
                  <FiEdit2 aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                  onClick={() => setIsDeleteOpen(true)}
                  aria-label={t('animals.card.deleteLabel')}
                >
                  <FiTrash2 aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className={styles.viewHeader}>
              <div className={styles.viewHeading}>
                <h2 className={styles.viewTitle}>{activeLabel}</h2>
                {activeView === 'dashboard' && (
                  <p className={styles.viewDescription}>
                    {t('animals.detail.dashboardDescription')}
                  </p>
                )}
              </div>
              {activeView === 'dashboard' && (
                <Button
                  variant="primary"
                  icon={FiPlus}
                  className={styles.addExpenseButton}
                  onClick={() => setIsExpenseModalOpen(true)}
                >
                  {t('animals.expenseModal.addButton')}
                </Button>
              )}
            </div>

            {activeView === 'dashboard' && (
              <div className={styles.viewContent}>
                <div className={styles.summaryGrid}>
                  <article className={`${styles.summaryCard} ${styles.summaryExpenses}`}>
                    <p className={styles.summaryLabel}>
                      {t('animals.detail.summaryTotalExpenses')}
                    </p>
                    <div className={styles.summaryBody}>
                      <div className={styles.summaryText}>
                        <p className={styles.summaryValue}>
                          {currency} {formatMoney(totalExpenses)}
                        </p>
                        <p className={styles.summaryHint}>
                          {t('animals.detail.expenseCount', { count: expenses.length })}
                        </p>
                      </div>
                      <span className={styles.summaryIcon} aria-hidden="true">
                        <FiBarChart2 />
                      </span>
                    </div>
                  </article>

                  <button
                    type="button"
                    className={`${styles.summaryCard} ${styles.summaryCardButton} ${styles.summaryBreeding}`}
                    onClick={() => setIsBreedingModalOpen(true)}
                  >
                    <span className={styles.summaryLabel}>
                      {t('animals.detail.summaryBreedingDate')}
                    </span>
                    <span className={styles.summaryBody}>
                      <span className={styles.summaryText}>
                        <span className={styles.summaryValue}>
                          {breedingDate ? formatDate(breedingDate) : t('animals.card.notSet')}
                        </span>
                        <span className={styles.summaryHint}>
                          {breedingDate
                            ? t('animals.detail.breedingDateHint')
                            : t('animals.detail.setDatePrompt')}
                        </span>
                      </span>
                      <span className={styles.summaryIcon} aria-hidden="true">
                        <FiCalendar />
                      </span>
                    </span>
                  </button>

                  <article className={`${styles.summaryCard} ${styles.summaryExpected}`}>
                    <p className={styles.summaryLabel}>
                      {t('animals.detail.summaryExpectedDelivery')}
                    </p>
                    <div className={styles.summaryBody}>
                      <div className={styles.summaryText}>
                        <p className={styles.summaryValue}>
                          {expectedDeliveryDate ? formatDate(expectedDeliveryDate) : '\u2014'}
                        </p>
                        <p className={styles.summaryHint}>{expectedHint}</p>
                      </div>
                      <span
                        className={`${styles.summaryIcon} ${styles.summaryIconExpected}`}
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
                        {t('animals.detail.expenseCategories')}
                      </h3>
                    </div>
                    {expenses.length > 0 && (
                      <button
                        type="button"
                        className={styles.textButton}
                        onClick={() => handleViewChange('expenses')}
                      >
                        {t('animals.detail.viewAll')}
                      </button>
                    )}
                  </div>

                  {expenseBreakdown.length > 0 ? (
                    <AnimalExpenseBarChart data={expenseBreakdown} currency={currency} />
                  ) : (
                    <p className={styles.emptyText}>{t('animals.detail.expensesEmpty')}</p>
                  )}
                </section>
              </div>
            )}

            {activeView === 'expenses' && (
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h3 className={styles.panelTitle}>{t('animals.detail.allExpenses')}</h3>
                    <p className={styles.panelSubtitle}>
                      {t('animals.detail.expensesDescription')}
                    </p>
                  </div>
                  <p className={styles.panelTotal}>
                    {currency} {formatMoney(totalExpenses)}
                  </p>
                </div>

                {expenses.length === 0 ? (
                  <p className={styles.emptyText}>{t('animals.detail.expensesEmpty')}</p>
                ) : (
                  <div className={styles.expenseList}>
                    {expenses.map((expense, index) => (
                      <div key={index} className={styles.expenseRow}>
                        <div className={styles.expenseInfo}>
                          <p className={styles.expenseCategory}>{expense.category}</p>
                          <p className={styles.expenseDate}>{formatDate(expense.date)}</p>
                        </div>
                        <p className={styles.expenseAmount}>
                          {currency} {formatMoney(expense.amount)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeView === 'breeding' && (
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h3 className={styles.panelTitle}>{t('animals.dates.cardTitle')}</h3>
                    <p className={styles.panelSubtitle}>
                      {t('animals.detail.breedingDescription')}
                    </p>
                  </div>
                  {breedingDate && (
                    <Button
                      variant="outline"
                      className={styles.clearButton}
                      onClick={() => {
                        setClearBreedingError('')
                        setIsClearBreedingOpen(true)
                      }}
                    >
                      {t('animals.breedingModal.clearButton')}
                    </Button>
                  )}
                </div>

                {breedingDate ? (
                  <>
                    <div className={styles.breedingGrid}>
                      <div className={styles.breedingItem}>
                        <span className={styles.breedingLabel}>
                          {t('animals.dates.breedingDateLabel')}
                        </span>
                        <span className={styles.breedingValue}>{formatDate(breedingDate)}</span>
                      </div>
                      <div className={styles.breedingItem}>
                        <span className={styles.breedingLabel}>
                          {t('animals.dates.expectedDeliveryLabel')}
                        </span>
                        <span className={styles.breedingValue}>
                          {expectedDeliveryDate
                            ? formatDate(expectedDeliveryDate)
                            : t('animals.dates.notAvailable')}
                        </span>
                        <span className={styles.breedingHint}>{expectedHint}</span>
                      </div>
                    </div>

                    <div className={styles.breedingActions}>
                      <Button
                        variant="primary"
                        icon={FiCalendar}
                        onClick={() => setIsBreedingModalOpen(true)}
                      >
                        {t('animals.dates.updateButton')}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className={styles.breedingEmpty}>
                    <span className={styles.breedingEmptyIcon} aria-hidden="true">
                      <FiCalendar />
                    </span>
                    <h4 className={styles.breedingEmptyTitle}>{t('animals.dates.emptyTitle')}</h4>
                    <p className={styles.breedingEmptyDescription}>
                      {t('animals.dates.emptyDescription')}
                    </p>
                    <Button
                      variant="primary"
                      icon={FiCalendar}
                      onClick={() => setIsBreedingModalOpen(true)}
                    >
                      {t('animals.dates.addButton')}
                    </Button>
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
              id="animal-navigation-drawer"
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-label={t('animals.detail.navigationLabel')}
            >
              <div className={styles.drawerHeader}>
                <span className={styles.drawerAnimal}>
                  <Icon aria-hidden="true" />
                  <span className={styles.drawerAnimalName}>{animal.name}</span>
                </span>
                <button
                  type="button"
                  className={styles.drawerClose}
                  onClick={() => setIsMenuOpen(false)}
                  aria-label={t('animals.detail.closeNavigation')}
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

      <EditAnimalModal
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        animal={animal}
        onUpdated={setAnimal}
      />

      <BreedingDateModal
        open={isBreedingModalOpen}
        onClose={() => setIsBreedingModalOpen(false)}
        animal={animal}
        onSaved={setAnimal}
      />

      <AddAnimalExpenseModal
        open={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        animal={animal}
        onSaved={setAnimal}
      />

      <ConfirmDialog
        open={isClearBreedingOpen}
        title={t('animals.breedingModal.clearTitle')}
        message={t('animals.breedingModal.clearMessage', { name: animal.name })}
        confirmLabel={t('animals.breedingModal.clearConfirm')}
        danger
        isSubmitting={isClearingBreeding}
        error={clearBreedingError}
        onConfirm={handleClearBreeding}
        onClose={() => {
          if (!isClearingBreeding) {
            setIsClearBreedingOpen(false)
            setClearBreedingError('')
          }
        }}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        title={t('animals.deleteModal.title')}
        message={t('animals.deleteModal.message', { name: animal.name })}
        confirmLabel={t('animals.deleteModal.confirm')}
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
