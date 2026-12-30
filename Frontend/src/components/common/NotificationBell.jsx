import { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { FiBell, FiX, FiCheck, FiAlertTriangle, FiSettings, FiInfo, FiDollarSign } from 'react-icons/fi'
import { GiSprout } from 'react-icons/gi'
import { useSelector } from 'react-redux'
import io from 'socket.io-client'
import env from '@/config/env'
import { getNotificationsApi, markNotificationReadApi, markAllNotificationsReadApi, deleteNotificationApi } from '@/api/notificationApi'
import styles from './NotificationBell.module.css'

const TYPE_ICONS = {
  SECURITY: FiAlertTriangle,
  SYSTEM: FiSettings,
  EXPENSE_ALERT: FiDollarSign,
  CROP_REMINDER: GiSprout,
  CROP_PARTNERSHIP: GiSprout,
  DEFAULT: FiInfo
}

const TYPE_LABELS = {
  SECURITY: 'Security',
  SYSTEM: 'System',
  EXPENSE_ALERT: 'Expense',
  CROP_REMINDER: 'Crop',
  CROP_PARTNERSHIP: 'Partnership'
}

const formatRelativeTime = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

export default function NotificationBell() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const dropdownRef = useRef(null)
  const bellRef = useRef(null)

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      setLoading(true)
      const response = await getNotificationsApi({ limit: 20 })
      if (response.data?.success) {
        const notifications = (response.data.notifications || []).map(n => ({
          ...n,
          id: n._id || n.id
        }))
        setNotifications(notifications)
        setUnreadCount(
          response.data.unreadCount ?? response.data.pagination?.unreadCount ?? 0
        )
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchNotifications()
    }
  }, [isAuthenticated, fetchNotifications])

  useEffect(() => {
    if (!isAuthenticated || !env.socketBaseUrl) return undefined

    const socket = io(env.socketBaseUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true
    })

    const refresh = () => fetchNotifications()
    socket.on('notification:new', refresh)
    socket.on('crop:partnership:request', refresh)
    socket.on('crop:partnership:accepted', refresh)
    socket.on('crop:partnership:rejected', refresh)
    socket.on('crop:partnership:cancelled', refresh)

    return () => {
      socket.off('notification:new', refresh)
      socket.off('crop:partnership:request', refresh)
      socket.off('crop:partnership:accepted', refresh)
      socket.off('crop:partnership:rejected', refresh)
      socket.off('crop:partnership:cancelled', refresh)
      socket.disconnect()
    }
  }, [isAuthenticated, fetchNotifications])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        bellRef.current &&
        !bellRef.current.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleToggle = () => {
    if (isAuthenticated) {
      setIsOpen(!isOpen)
      if (!isOpen) fetchNotifications()
    }
  }

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationReadApi(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsReadApi()
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error('Failed to mark all as read:', error)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteNotificationApi(id)
      setNotifications((prev) => {
        const notification = prev.find((n) => n.id === id)
        const newNotifications = prev.filter((n) => n.id !== id)
        if (notification && !notification.isRead) {
          setUnreadCount((c) => Math.max(0, c - 1))
        }
        return newNotifications
      })
    } catch (error) {
      console.error('Failed to delete notification:', error)
    }
  }

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id)
    }

    if (notification.type === 'CROP_PARTNERSHIP') {
      setIsOpen(false)
      navigate('/crops')
    }
  }

  if (!isAuthenticated) {
    return (
      <button
        ref={bellRef}
        className={styles.bellButton}
        aria-label={t('notifications.bellAriaLabel')}
        disabled
      >
        <FiBell className={styles.bellIcon} aria-hidden="true" />
      </button>
    )
  }

  return (
    <div className={styles.container}>
      <button
        ref={bellRef}
        className={styles.bellButton}
        onClick={handleToggle}
        aria-label={t('notifications.bellAriaLabel')}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <FiBell className={styles.bellIcon} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className={styles.badge} aria-label={t('notifications.unreadCount', { count: unreadCount })}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          ref={dropdownRef}
          className={styles.dropdown}
          role="menu"
          aria-label={t('notifications.dropdownLabel')}
        >
          <div className={styles.dropdownHeader}>
            <h3 className={styles.dropdownTitle}>{t('notifications.title')}</h3>
            {unreadCount > 0 && (
              <button
                className={styles.markAllReadBtn}
                onClick={handleMarkAllAsRead}
                aria-label={t('notifications.markAllRead')}
              >
                {t('notifications.markAllRead')}
              </button>
            )}
          </div>

          <div className={styles.dropdownList}>
            {loading ? (
              <div className={styles.loading}>{t('notifications.loading')}</div>
            ) : notifications.length === 0 ? (
              <div className={styles.emptyState}>
                <FiBell className={styles.emptyIcon} aria-hidden="true" />
                <p>{t('notifications.empty')}</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const IconComponent = TYPE_ICONS[notification.type] || TYPE_ICONS.DEFAULT
                const typeLabel = TYPE_LABELS[notification.type] || notification.type

                return (
                  <div
                    key={notification.id}
                    className={`${styles.notificationItem} ${!notification.isRead ? styles.unread : ''}`}
                    role="menuitem"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className={styles.notificationIconWrapper}>
                      <IconComponent className={`${styles.notificationIcon} ${styles[`icon-${notification.type.toLowerCase()}`]}`} aria-hidden="true" />
                    </div>
                    <div className={styles.notificationContent}>
                      <div className={styles.notificationHeader}>
                        <span className={styles.notificationType}>{typeLabel}</span>
                        <span className={styles.notificationTime}>{formatRelativeTime(notification.createdAt)}</span>
                      </div>
                      <h4 className={styles.notificationTitle}>{notification.title}</h4>
                      <p className={styles.notificationMessage}>{notification.message}</p>
                    </div>
                    <div className={styles.notificationActions}>
                      {!notification.isRead && (
                        <button
                          className={styles.actionBtn}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMarkAsRead(notification.id)
                          }}
                          aria-label={t('notifications.markRead')}
                        >
                          <FiCheck className={styles.actionIcon} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        className={styles.actionBtn}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(notification.id)
                        }}
                        aria-label={t('notifications.dismiss')}
                      >
                        <FiX className={styles.actionIcon} aria-hidden="true" />
                      </button>
                    </div>
                    {!notification.isRead && <div className={styles.unreadIndicator} aria-hidden="true" />}
                  </div>
                )
              })
            )}
          </div>

          {notifications.length > 0 && (
            <div className={styles.dropdownFooter}>
              <p className={styles.footerText}>{t('notifications.footerText')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}