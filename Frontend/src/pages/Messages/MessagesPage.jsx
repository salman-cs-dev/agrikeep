import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiAlertCircle, FiMessageCircle, FiUser } from 'react-icons/fi'
import io from 'socket.io-client'
import env from '@/config/env'
import { listConversationsApi } from '@/api/conversationApi'
import { getErrorMessage } from '@/api/axiosClient'
import ChatPanel from '@/components/chat/ChatPanel'
import EmptyState from '@/components/common/EmptyState'
import styles from './MessagesPage.module.css'

const formatTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const sameDay = date.toDateString() === now.toDateString()
  if (sameDay) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString([], { day: 'numeric', month: 'short' })
}

const getPreviewText = (lastMessage, t) => {
  if (!lastMessage) return t('messages.startConversation')
  if (lastMessage.type === 'audio') return t('chat.voiceMessage')
  if (lastMessage.type === 'image') return t('chat.photo')
  return lastMessage.text || t('messages.startConversation')
}

export default function MessagesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { conversationId } = useParams()
  const user = useSelector((state) => state.auth.user)
  const [conversations, setConversations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const mountedRef = useRef(true)

  const hasSelection = Boolean(conversationId)

  const loadConversations = useCallback(async (showLoader = false) => {
    if (showLoader) setIsLoading(true)
    try {
      const { data } = await listConversationsApi()
      if (mountedRef.current) {
        setConversations(data.conversations || [])
        setError(null)
      }
    } catch (err) {
      if (mountedRef.current) setError(getErrorMessage(err))
    } finally {
      if (mountedRef.current) setIsLoading(false)
    }
  }, [])

  const handleConversationRead = useCallback(() => {
    loadConversations()
  }, [loadConversations])

  useEffect(() => {
    mountedRef.current = true
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadConversations(true)

    return () => {
      mountedRef.current = false
    }
  }, [loadConversations])

  useEffect(() => {
    if (!user?.id || !env.socketBaseUrl) return undefined

    const socket = io(env.socketBaseUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true
    })

    const refresh = () => loadConversations()
    socket.on('conversation:new', refresh)
    socket.on('conversation:deleted', refresh)
    socket.on('message:new', refresh)
    socket.on('message:read', refresh)

    return () => {
      socket.off('conversation:new', refresh)
      socket.off('conversation:deleted', refresh)
      socket.off('message:new', refresh)
      socket.off('message:read', refresh)
      socket.disconnect()
    }
  }, [user?.id, loadConversations])

  return (
    <div className={styles.page}>
      <div className={`${styles.layout} ${hasSelection ? styles.chatOpen : ''}`}>
        <aside className={styles.sidebar}>
          <header className={styles.sidebarHeader}>
            <h1 className={styles.title}>{t('messages.title')}</h1>
            <p className={styles.subtitle}>{t('messages.subtitle')}</p>
          </header>

          <div className={styles.listScroll}>
            {isLoading && (
              <div className={styles.list}>
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className={styles.skeletonCard}>
                    <div className={styles.skeletonAvatar} />
                    <div className={styles.skeletonBody}>
                      <div className={styles.skeletonLine} style={{ width: '45%' }} />
                      <div className={styles.skeletonLine} style={{ width: '75%' }} />
                      <div className={styles.skeletonLine} style={{ width: '35%' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isLoading && error && (
              <div className={styles.error} role="alert">
                <FiAlertCircle aria-hidden="true" />
                <span>{error}</span>
                <button type="button" className={styles.retryBtn} onClick={() => loadConversations(true)}>
                  {t('common.retry')}
                </button>
              </div>
            )}

            {!isLoading && !error && conversations.length === 0 && (
              <EmptyState
                icon={FiMessageCircle}
                title={t('messages.noConversations')}
                description={t('messages.noConversationsDesc')}
                actionLabel={t('messages.browseAds')}
                actionTo="/ads"
              />
            )}

            {!isLoading && !error && conversations.length > 0 && (
              <div className={styles.list}>
                {conversations.map((conversation) => {
                  const other = conversation.farmer || {}
                  const ad = conversation.ad
                  const lastMessage = conversation.lastMessage
                  const isSelected = String(conversation.id) === String(conversationId)

                  return (
                    <Link
                      key={conversation.id}
                      to={`/messages/${conversation.id}`}
                      className={`${styles.card} ${isSelected ? styles.cardSelected : ''}`}
                      aria-current={isSelected ? 'page' : undefined}
                    >
                      <div className={styles.avatar}>
                        {other.avatar ? (
                          <img src={other.avatar} alt="" className={styles.avatarImg} />
                        ) : (
                          <FiUser className={styles.avatarIcon} aria-hidden="true" />
                        )}
                      </div>

                      <div className={styles.cardBody}>
                        <div className={styles.cardTop}>
                          <span className={styles.name}>{other.name || t('messages.farmer')}</span>
                          <span className={styles.time}>
                            {formatTime(lastMessage?.createdAt || conversation.updatedAt)}
                          </span>
                        </div>

                        {ad && (
                          <span className={styles.adContext}>
                            {t('messages.aboutAd', { name: ad.name })}
                          </span>
                        )}

                        <div className={styles.cardBottom}>
                          <span className={styles.preview}>{getPreviewText(lastMessage, t)}</span>
                          {conversation.unreadCount > 0 && (
                            <span className={styles.unread}>
                              {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>

                      {ad?.image && (
                        <img src={ad.image} alt="" className={styles.adThumb} />
                      )}
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </aside>

        <section className={styles.chatPane} aria-label={t('chat.title')}>
          {hasSelection ? (
            <ChatPanel
              conversationId={conversationId}
              onBack={() => navigate('/messages', { replace: true })}
              onRead={handleConversationRead}
              embedded
            />
          ) : (
            <div className={styles.placeholder}>
              <span className={styles.placeholderIcon}>
                <FiMessageCircle aria-hidden="true" />
              </span>
              <h2 className={styles.placeholderTitle}>{t('messages.selectConversation')}</h2>
              <p className={styles.placeholderText}>{t('messages.selectConversationDesc')}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
