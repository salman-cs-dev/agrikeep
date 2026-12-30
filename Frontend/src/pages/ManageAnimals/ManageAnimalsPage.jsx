import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiPlus, FiSearch } from 'react-icons/fi'
import { GiCow } from 'react-icons/gi'
import { toast } from 'react-toastify'
import Seo from '@/components/common/Seo'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import AnimalCard from '@/components/animals/AnimalCard'
import AnimalCardSkeleton from '@/components/animals/AnimalCardSkeleton'
import AddAnimalModal from '@/components/animals/AddAnimalModal'
import EditAnimalModal from '@/components/animals/EditAnimalModal'
import Skeleton from '@/components/common/Skeleton'
import { getAnimalsApi, deleteAnimalApi } from '@/api/animalsApi'
import { getErrorMessage } from '@/api/axiosClient'
import styles from './ManageAnimalsPage.module.css'

export default function ManageAnimalsPage() {
  const { t } = useTranslation()
  const [animals, setAnimals] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [editingAnimal, setEditingAnimal] = useState(null)
  const [deletingAnimal, setDeletingAnimal] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    let isMounted = true

    getAnimalsApi()
      .then(({ data }) => {
        if (isMounted) setAnimals(data.animals)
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

  const filteredAnimals = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return animals
    return animals.filter((animal) => animal.name.toLowerCase().includes(normalized))
  }, [animals, query])

  const handleAnimalCreated = (newAnimal) => {
    setAnimals((prev) => [newAnimal, ...prev])
    toast.success(t('animals.toast.created'))
  }

  const handleAnimalUpdated = (updatedAnimal) => {
    setAnimals((prev) => prev.map((animal) => (animal._id === updatedAnimal._id ? updatedAnimal : animal)))
  }

  const handleDeleteConfirm = async () => {
    if (!deletingAnimal) return
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deleteAnimalApi(deletingAnimal._id)
      setAnimals((prev) => prev.filter((animal) => animal._id !== deletingAnimal._id))
      setDeletingAnimal(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Seo title={t('animals.page.title')} description={t('animals.page.description')} path="/manage-animals" />
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.header}>
            <div className={styles.headerText}>
              <h1 className={styles.title}>{t('animals.page.title')}</h1>
              {isLoading ? (
                <Skeleton width="8rem" height="0.95rem" />
              ) : (
                <p className={styles.totalAnimals}>{t('animals.page.totalAnimals', { count: animals.length })}</p>
              )}
            </div>

            <Button variant="primary" icon={FiPlus} onClick={() => setIsAddModalOpen(true)}>
              {t('animals.page.addAnimal')}
            </Button>
          </div>

          {isLoading && (
            <div className={styles.grid}>
              {Array.from({ length: 6 }).map((_, index) => (
                <AnimalCardSkeleton key={index} />
              ))}
            </div>
          )}
          {!isLoading && error && <p className={styles.status}>{error}</p>}

          {!isLoading && !error && animals.length === 0 && (
            <EmptyState
              icon={GiCow}
              title={t('animals.empty.title')}
              description={t('animals.empty.description')}
              actionLabel={t('animals.page.addAnimal')}
              onAction={() => setIsAddModalOpen(true)}
            />
          )}

          {!isLoading && !error && animals.length > 0 && (
            <>
              <div className={styles.searchBox}>
                <FiSearch className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder={t('animals.page.searchPlaceholder')}
                  aria-label={t('animals.page.searchPlaceholder')}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>

              {filteredAnimals.length === 0 ? (
                <p className={styles.noResults}>{t('animals.page.noResults')}</p>
              ) : (
                <div className={styles.grid}>
                  {filteredAnimals.map((animal) => (
                    <AnimalCard
                      key={animal._id}
                      animal={animal}
                      onEdit={setEditingAnimal}
                      onDelete={(target) => {
                        setDeletingAnimal(target)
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

      <AddAnimalModal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onCreated={handleAnimalCreated} />

      <EditAnimalModal
        open={!!editingAnimal}
        onClose={() => setEditingAnimal(null)}
        animal={editingAnimal}
        onUpdated={handleAnimalUpdated}
      />

      <ConfirmDialog
        open={!!deletingAnimal}
        title={t('animals.deleteModal.title')}
        message={t('animals.deleteModal.message', { name: deletingAnimal?.name })}
        confirmLabel={t('animals.deleteModal.confirm')}
        danger
        isSubmitting={isDeleting}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onClose={() => {
          if (!isDeleting) {
            setDeletingAnimal(null)
            setDeleteError('')
          }
        }}
      />
    </>
  )
}
