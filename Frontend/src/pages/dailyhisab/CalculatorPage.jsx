import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiPlus, FiSearch } from 'react-icons/fi'
import { FaCalculator } from 'react-icons/fa'
import Seo from '@/components/common/Seo'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import HisabTypeCard from '@/components/dailyhisab/HisabTypeCard'
import HisabTypeCardSkeleton from '@/components/dailyhisab/HisabTypeCardSkeleton'
import AddHisabModal from '@/components/dailyhisab/AddHisabModal'
import EditHisabTypeModal from '@/components/dailyhisab/EditHisabTypeModal'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import Skeleton from '@/components/common/Skeleton'
import { getHisabTypesApi, deleteHisabTypeApi } from '@/api/hisabApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './CalculatorPage.module.css'

export default function CalculatorPage() {
  const { t } = useTranslation()
  const [types, setTypes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingType, setEditingType] = useState(null)
  const [deletingType, setDeletingType] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let isMounted = true

    getHisabTypesApi()
      .then(({ data }) => {
        if (isMounted) setTypes(data.types)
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
  }, [])

  const totalAmount = useMemo(() => types.reduce((sum, type) => sum + type.totalAmount, 0), [types])

  const filteredTypes = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return types
    return types.filter((type) => type.name.toLowerCase().includes(normalized))
  }, [types, query])

  const handleTypeCreated = (newType) => {
    setTypes((prev) => [...prev, { ...newType, peopleCount: 0, totalAmount: 0, totalQuantity: 0, lastEntryDate: null }])
  }

  const handleTypeUpdated = (updatedType) => {
    setTypes((prev) =>
      prev.map((type) =>
        type.id === updatedType.id
          ? { ...type, name: updatedType.name, unit: updatedType.unit, icon: updatedType.icon ?? type.icon }
          : type,
      ),
    )
  }

  const handleDeleteConfirm = async () => {
    if (!deletingType) return
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deleteHisabTypeApi(deletingType.id)
      setTypes((prev) => prev.filter((type) => type.id !== deletingType.id))
      setDeletingType(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Seo
        title={t('calculator.page.title')}
        description={t('calculator.page.description')}
        path="/calculator"
      />
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.header}>
            <div className={styles.headerText}>
              <h1 className={styles.title}>{t('calculator.page.title')}</h1>
              <div className={styles.statsRow}>
                {isLoading ? (
                  <Skeleton width="8rem" height="0.95rem" />
                ) : (
                  <p className={styles.activeHisabs}>
                    {t('calculator.page.activeHisabs', { count: types.length })}
                  </p>
                )}
                <div className={styles.statBlock}>
                  <span className={styles.statLabel}>{t('calculator.page.totalAmountLabel')}</span>
                  {isLoading ? (
                    <Skeleton width="5rem" height="1.1rem" />
                  ) : (
                    <span className={styles.statValue}>
                      {t('mandi.currency')} {totalAmount.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Button variant="primary" icon={FiPlus} onClick={() => setIsAddModalOpen(true)}>
              {t('calculator.page.addHisab')}
            </Button>
          </div>

          {isLoading && (
            <div className={styles.grid}>
              {Array.from({ length: 6 }).map((_, index) => (
                <HisabTypeCardSkeleton key={index} />
              ))}
            </div>
          )}
          {!isLoading && error && <p className={styles.status}>{error}</p>}

          {!isLoading && !error && types.length === 0 && (
            <EmptyState
              icon={FaCalculator}
              title={t('calculator.empty.title')}
              description={t('calculator.empty.description')}
              actionLabel={t('calculator.page.addHisab')}
              onAction={() => setIsAddModalOpen(true)}
            />
          )}

          {!isLoading && !error && types.length > 0 && (
            <>
              <div className={styles.searchBox}>
                <FiSearch className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder={t('calculator.page.searchPlaceholder')}
                  aria-label={t('calculator.page.searchPlaceholder')}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>

              {filteredTypes.length === 0 ? (
                <p className={styles.noResults}>{t('calculator.page.noResults')}</p>
              ) : (
                <div className={styles.grid}>
                  {filteredTypes.map((type) => (
                    <HisabTypeCard
                      key={type.id}
                      hisabType={{ id: type.id, name: type.name, icon: type.icon, unit: type.unit }}
                      summary={{
                        peopleCount: type.peopleCount,
                        totalAmount: type.totalAmount,
                        totalQuantity: type.totalQuantity,
                        lastEntryDate: type.lastEntryDate,
                      }}
                      onEdit={setEditingType}
                      onDelete={(target) => {
                        setDeletingType(target)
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

      <AddHisabModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={handleTypeCreated}
      />

      <EditHisabTypeModal
        open={!!editingType}
        onClose={() => setEditingType(null)}
        hisabType={editingType}
        onUpdated={handleTypeUpdated}
      />

      <ConfirmDialog
        open={!!deletingType}
        title={t('calculator.deleteTypeModal.title')}
        message={t('calculator.deleteTypeModal.message', { name: deletingType?.name })}
        confirmLabel={t('calculator.deleteTypeModal.confirm')}
        danger
        isSubmitting={isDeleting}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onClose={() => {
          if (!isDeleting) {
            setDeletingType(null)
            setDeleteError('')
          }
        }}
      />
    </>
  )
}
