import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiArrowLeft, FiPlus, FiAlertCircle, FiUsers, FiSearch } from 'react-icons/fi'
import Seo from '@/components/common/Seo'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import HisabCard from '@/components/dailyhisab/HisabCard'
import HisabCardSkeleton from '@/components/dailyhisab/HisabCardSkeleton'
import AddHisabPersonModal from '@/components/dailyhisab/AddHisabPersonModal'
import EditHisabPersonModal from '@/components/dailyhisab/EditHisabPersonModal'
import Skeleton from '@/components/common/Skeleton'
import { HISAB_ICONS, DEFAULT_HISAB_ICON } from '@/data/hisabTypes'
import { getPeopleByTypeApi, deletePersonApi } from '@/api/hisabApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './CalculatorPeoplePage.module.css'

export default function CalculatorPeoplePage() {
  const { t } = useTranslation()
  const { type: typeId } = useParams()
  const [hisabType, setHisabType] = useState(null)
  const [people, setPeople] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [editingPerson, setEditingPerson] = useState(null)
  const [deletingPerson, setDeletingPerson] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    let isMounted = true

    getPeopleByTypeApi(typeId)
      .then(({ data }) => {
        if (!isMounted) return
        setHisabType(data.type)
        setPeople(data.people)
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
  }, [typeId])

  const handlePersonCreated = (newPerson) => {
    setPeople((prev) => [newPerson, ...prev])
  }

  const handlePersonUpdated = (updatedPerson) => {
    setPeople((prev) => prev.map((person) => (person.id === updatedPerson.id ? updatedPerson : person)))
  }

  const handleDeleteConfirm = async () => {
    if (!deletingPerson) return
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deletePersonApi(deletingPerson.id)
      setPeople((prev) => prev.filter((person) => person.id !== deletingPerson.id))
      setDeletingPerson(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setIsDeleting(false)
    }
  }

  const filteredPeople = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return people
    return people.filter((person) => person.name.toLowerCase().includes(normalized))
  }, [people, query])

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
            <div className={styles.headerText}>
              <Skeleton width="8rem" height="1.2rem" />
              <div style={{ marginTop: '0.5rem' }}>
                <Skeleton width="10rem" height="0.85rem" />
              </div>
            </div>
          </div>

          <div className={styles.grid}>
            {Array.from({ length: 4 }).map((_, index) => (
              <HisabCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </main>
    )
  }

  if (notFound || error || !hisabType) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <EmptyState
            icon={FiAlertCircle}
            title={error || t('calculator.people.notFound')}
            description={!error ? t('calculator.people.notFoundDescription') : undefined}
            actionLabel={t('calculator.detail.backToCalculator')}
            actionTo="/calculator"
          />
        </div>
      </main>
    )
  }

  const Icon = HISAB_ICONS[hisabType.icon] ?? DEFAULT_HISAB_ICON
  const currency = t('mandi.currency')
  const totalAmount = people.reduce((sum, person) => sum + person.totalAmount, 0)

  return (
    <>
      <Seo title={hisabType.name} description={hisabType.name} path={`/calculator/${typeId}`} />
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
            <span className={styles.headerIcon}>
              <Icon aria-hidden="true" />
            </span>
            <div className={styles.headerText}>
              <h1 className={styles.title}>{hisabType.name}</h1>
              <p className={styles.subtitle}>
                <span>{t('calculator.people.count', { count: people.length })}</span>
                <span>
                  {currency} {totalAmount.toLocaleString()}
                </span>
              </p>
            </div>

            <Button
              variant="primary"
              icon={FiPlus}
              className={styles.addButton}
              onClick={() => setIsAddModalOpen(true)}
            >
              {t('calculator.people.addPerson')}
            </Button>
          </div>

          {people.length === 0 ? (
            <EmptyState
              icon={FiUsers}
              title={t('calculator.people.emptyTitle')}
              description={t('calculator.people.empty')}
              actionLabel={t('calculator.people.addPerson')}
              onAction={() => setIsAddModalOpen(true)}
            />
          ) : (
            <>
              <div className={styles.searchBox}>
                <FiSearch className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder={t('calculator.people.searchPlaceholder')}
                  aria-label={t('calculator.people.searchPlaceholder')}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>

              {filteredPeople.length === 0 ? (
                <p className={styles.noResults}>{t('calculator.people.noResults')}</p>
              ) : (
                <div className={styles.grid}>
                  {filteredPeople.map((person) => (
                    <HisabCard
                      key={person.id}
                      person={person}
                      hisabType={hisabType}
                      onEdit={setEditingPerson}
                      onDelete={(target) => {
                        setDeletingPerson(target)
                        setDeleteError('')
                      }}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <AddHisabPersonModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        hisabType={hisabType}
        onCreated={handlePersonCreated}
      />

      <EditHisabPersonModal
        open={!!editingPerson}
        onClose={() => setEditingPerson(null)}
        person={editingPerson}
        hisabType={hisabType}
        onUpdated={handlePersonUpdated}
      />

      <ConfirmDialog
        open={!!deletingPerson}
        title={t('calculator.deleteModal.title')}
        message={t('calculator.deleteModal.message', { name: deletingPerson?.name })}
        confirmLabel={t('calculator.deleteModal.confirm')}
        danger
        isSubmitting={isDeleting}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onClose={() => {
          if (!isDeleting) {
            setDeletingPerson(null)
            setDeleteError('')
          }
        }}
      />
    </>
  )
}
