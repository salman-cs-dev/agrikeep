import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiPlus, FiSearch } from 'react-icons/fi'
import { GiSprout } from 'react-icons/gi'
import { toast } from 'react-toastify'
import Seo from '@/components/common/Seo'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import CropCard from '@/components/crops/CropCard'
import CropCardSkeleton from '@/components/crops/CropCardSkeleton'
import AddCropModal from '@/components/crops/AddCropModal'
import EditCropModal from '@/components/crops/EditCropModal'
import PartnershipRequestsSection from '@/components/crops/PartnershipRequestsSection'
import Skeleton from '@/components/common/Skeleton'
import { getCropsApi, deleteCropApi } from '@/api/cropsApi'
import {
  acceptPartnershipRequestApi,
  cancelPartnershipRequestApi,
  getPartnershipRequestsApi,
  rejectPartnershipRequestApi,
} from '@/api/cropPartnershipApi'
import { getErrorMessage } from '@/api/axiosClient'
import useCropRealtime from '@/hooks/useCropRealtime'
import styles from './CropsPage.module.css'

export default function CropsPage() {
  const { t } = useTranslation()
  const [crops, setCrops] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [editingCrop, setEditingCrop] = useState(null)
  const [deletingCrop, setDeletingCrop] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] })
  const [requestsLoading, setRequestsLoading] = useState(true)
  const [requestsError, setRequestsError] = useState('')
  const [requestActionId, setRequestActionId] = useState(null)

  const loadCrops = useCallback(async ({ showLoader = false } = {}) => {
    if (showLoader) setIsLoading(true)
    try {
      const { data } = await getCropsApi()
      setCrops(data.crops || [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      if (showLoader) setIsLoading(false)
    }
  }, [])

  const loadRequests = useCallback(async ({ showLoader = false } = {}) => {
    if (showLoader) setRequestsLoading(true)
    try {
      const { data } = await getPartnershipRequestsApi()
      setRequests({
        incoming: data.incoming || [],
        outgoing: data.outgoing || [],
      })
      setRequestsError('')
    } catch (err) {
      setRequestsError(getErrorMessage(err))
    } finally {
      if (showLoader) setRequestsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCrops({ showLoader: true })
    loadRequests({ showLoader: true })
  }, [loadCrops, loadRequests])

  const handleRealtimeEvent = useCallback(() => {
    loadCrops()
    loadRequests()
  }, [loadCrops, loadRequests])

  useCropRealtime(true, handleRealtimeEvent)

  const totalExpenses = useMemo(
    () => crops.reduce((sum, crop) => sum + crop.totalExpenses, 0),
    [crops],
  )

  const filteredCrops = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return crops
    return crops.filter((crop) => crop.name.toLowerCase().includes(normalized))
  }, [crops, query])

  const handleCropCreated = (newCrop) => {
    setCrops((prev) => [newCrop, ...prev])
    toast.success(t('crops.toast.created'))
  }

  const handleCropUpdated = (updatedCrop) => {
    setCrops((prev) => prev.map((crop) => (crop.id === updatedCrop.id ? updatedCrop : crop)))
  }

  const handleAcceptRequest = async (request) => {
    setRequestActionId(request.id)
    try {
      await acceptPartnershipRequestApi(request.id)
      toast.success(t('crops.partnershipRequests.acceptedToast'))
      await Promise.all([loadCrops(), loadRequests()])
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setRequestActionId(null)
    }
  }

  const handleRejectRequest = async (request) => {
    setRequestActionId(request.id)
    try {
      await rejectPartnershipRequestApi(request.id)
      toast.info(t('crops.partnershipRequests.rejectedToast'))
      await loadRequests()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setRequestActionId(null)
    }
  }

  const handleCancelRequest = async (request) => {
    setRequestActionId(request.id)
    try {
      await cancelPartnershipRequestApi(request.id)
      toast.info(t('crops.partnershipRequests.cancelledToast'))
      await loadRequests()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setRequestActionId(null)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingCrop) return
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deleteCropApi(deletingCrop.id)
      setCrops((prev) => prev.filter((crop) => crop.id !== deletingCrop.id))
      setDeletingCrop(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Seo title={t('crops.page.title')} description={t('crops.page.description')} path="/crops" />
      <main className={styles.page}>
        <div className={styles.content}>
          <div className={styles.header}>
            <div className={styles.headerText}>
              <h1 className={styles.title}>{t('crops.page.title')}</h1>
              <div className={styles.statsRow}>
                {isLoading ? (
                  <Skeleton width="8rem" height="0.95rem" />
                ) : (
                  <p className={styles.activeCrops}>
                    {t('crops.page.activeCrops', { count: crops.length })}
                  </p>
                )}
                <div className={styles.statBlock}>
                  <span className={styles.statLabel}>{t('crops.page.totalExpensesLabel')}</span>
                  {isLoading ? (
                    <Skeleton width="5rem" height="1.1rem" />
                  ) : (
                    <span className={styles.statValue}>
                      {t('mandi.currency')} {totalExpenses.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Button variant="primary" icon={FiPlus} onClick={() => setIsAddModalOpen(true)}>
              {t('crops.page.addCrop')}
            </Button>
          </div>

          <PartnershipRequestsSection
            incoming={requests.incoming}
            outgoing={requests.outgoing}
            isLoading={requestsLoading}
            error={requestsError}
            actionId={requestActionId}
            onAccept={handleAcceptRequest}
            onReject={handleRejectRequest}
            onCancel={handleCancelRequest}
          />

          {isLoading && (
            <div className={styles.grid}>
              {Array.from({ length: 6 }).map((_, index) => (
                <CropCardSkeleton key={index} />
              ))}
            </div>
          )}
          {!isLoading && error && <p className={styles.status}>{error}</p>}

          {!isLoading && !error && crops.length === 0 && (
            <EmptyState
              icon={GiSprout}
              title={t('crops.empty.title')}
              description={t('crops.empty.description')}
              actionLabel={t('crops.page.addCrop')}
              onAction={() => setIsAddModalOpen(true)}
            />
          )}

          {!isLoading && !error && crops.length > 0 && (
            <>
              <div className={styles.searchBox}>
                <FiSearch className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder={t('crops.page.searchPlaceholder')}
                  aria-label={t('crops.page.searchPlaceholder')}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>

              {filteredCrops.length === 0 ? (
                <p className={styles.noResults}>{t('crops.page.noResults')}</p>
              ) : (
                <div className={styles.grid}>
                  {filteredCrops.map((crop) => (
                    <CropCard
                      key={crop.id}
                      crop={crop}
                      onEdit={setEditingCrop}
                      onDelete={(target) => {
                        setDeletingCrop(target)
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

      <AddCropModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={handleCropCreated}
      />

      <EditCropModal
        open={!!editingCrop}
        onClose={() => setEditingCrop(null)}
        crop={editingCrop}
        onUpdated={handleCropUpdated}
      />

      <ConfirmDialog
        open={!!deletingCrop}
        title={t('crops.deleteModal.title')}
        message={t('crops.deleteModal.message', { name: deletingCrop?.name })}
        confirmLabel={t('crops.deleteModal.confirm')}
        danger
        isSubmitting={isDeleting}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onClose={() => {
          if (!isDeleting) {
            setDeletingCrop(null)
            setDeleteError('')
          }
        }}
      />
    </>
  )
}
