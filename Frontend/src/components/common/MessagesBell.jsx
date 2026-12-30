import { useCallback, useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { FiMessageCircle } from 'react-icons/fi'
import io from 'socket.io-client'
import env from '@/config/env'
import { listConversationsApi } from '@/api/conversationApi'
import styles from './MessagesBell.module.css'

export default function MessagesBell() {
  const { t } = useTranslation()
  const location = useLocation()
  const user = useSelector((state) => state.auth.user)
  const [unreadCount, setUnreadCount] = useState(0)

  const refreshUnread = useCallback(async () => {
    if (!user?.id) return
    try {
      const { data } = await listConversationsApi()
      const total = (data.conversations || []).reduce(
        (sum, conversation) => sum + Number(conversation.unreadCount || 0),
        0
      )
      setUnreadCount(total)
    } catch {
      setUnreadCount(0)
    }
  }, [user?.id])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshUnread()
  }, [refreshUnread, location.pathname])

  useEffect(() => {
    if (!user?.id || !env.socketBaseUrl) return undefined

    const socket = io(env.socketBaseUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true
    })

    socket.on('conversation:new', refreshUnread)
    socket.on('conversation:deleted', refreshUnread)
    socket.on('message:new', refreshUnread)
    socket.on('message:read', refreshUnread)

    return () => {
      socket.off('conversation:new', refreshUnread)
      socket.off('conversation:deleted', refreshUnread)
      socket.off('message:new', refreshUnread)
      socket.off('message:read', refreshUnread)
      socket.disconnect()
    }
  }, [user?.id, refreshUnread])

  if (!user?.id) return null

  return (
    <NavLink
      to="/messages"
      className={({ isActive }) => `${styles.button} ${isActive ? styles.active : ''}`}
      aria-label={t('messages.openInbox')}
      title={t('messages.title')}
    >
      <span className={styles.iconWrapper}>
        <FiMessageCircle className={styles.icon} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className={styles.badge}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </span>
      <span className={styles.label}>{t('messages.title')}</span>
    </NavLink>
  )
}
