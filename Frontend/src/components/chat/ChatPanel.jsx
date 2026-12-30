import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  FiAlertCircle,
  FiArrowLeft,
  FiClock,
  FiMic,
  FiPaperclip,
  FiPause,
  FiPlay,
  FiSend,
  FiSmile,
  FiTag,
  FiUser,
  FiX
} from 'react-icons/fi'
import io from 'socket.io-client'
import env from '@/config/env'
import {
  getConversationApi,
  getMessagesApi,
  markConversationReadApi,
  sendAudioMessageApi,
  sendImageMessageApi,
  sendMessageApi
} from '@/api/conversationApi'
import { getErrorMessage } from '@/api/axiosClient'
import Button from '@/components/common/Button'
import styles from './ChatPanel.module.css'

const EMOJIS = [
  '😀', '😂', '😊', '😍', '👍', '🙏',
  '🌾', '🌱', '🐄', '🚜', '💰', '📅',
  '✅', '❤️', '🔥', '🤝', '🙌', '🥕'
]

const AUDIO_MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
  'audio/mpeg'
]

const MAX_RECORDING_SECONDS = 120
const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const parseDuration = (value) => {
  if (value === null || value === undefined || value === '') return 0
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const text = String(value)
  if (text.includes(':')) {
    const [minutes, seconds] = text.split(':').map(Number)
    return (Number.isFinite(minutes) ? minutes * 60 : 0) + (Number.isFinite(seconds) ? seconds : 0)
  }
  const numeric = Number(text)
  return Number.isFinite(numeric) ? numeric : 0
}

const formatDuration = (value) => {
  const total = Math.max(0, Math.round(Number(value) || 0))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

const formatMessageTime = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getSupportedMimeType = () => {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return ''
  }
  return AUDIO_MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type)) || ''
}

const getAudioExtension = (mimeType = '') => {
  if (mimeType.includes('mp4')) return 'm4a'
  if (mimeType.includes('ogg')) return 'ogg'
  if (mimeType.includes('mpeg')) return 'mp3'
  if (mimeType.includes('wav')) return 'wav'
  return 'webm'
}

function AudioMessage({ src, duration, isMine, label }) {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [totalTime, setTotalTime] = useState(() => parseDuration(duration))

  const handlePlayPause = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      audio.pause()
      return
    }

    try {
      await audio.play()
    } catch {
      setIsPlaying(false)
    }
  }

  const handleLoadedMetadata = () => {
    const audio = audioRef.current
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      setTotalTime(audio.duration)
    }
  }

  const handleSeek = (event) => {
    const audio = audioRef.current
    if (!audio || !totalTime) return
    audio.currentTime = Number(event.target.value)
    setCurrentTime(audio.currentTime)
  }

  const progress = totalTime ? Math.min(100, (currentTime / totalTime) * 100) : 0
  const displayTime = currentTime > 0 && isPlaying ? currentTime : totalTime

  return (
    <div className={`${styles.audioMessage} ${isMine ? styles.audioMine : styles.audioTheirs}`}>
      <button
        type="button"
        className={styles.audioPlayBtn}
        onClick={handlePlayPause}
        aria-label={label}
      >
        {isPlaying ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
      </button>

      <div className={styles.audioBody}>
        <div className={styles.audioTrack}>
          <span className={styles.audioProgress} style={{ width: `${progress}%` }} />
          <input
            type="range"
            min="0"
            max={totalTime || 0}
            step="0.1"
            value={Math.min(currentTime, totalTime || 0)}
            onChange={handleSeek}
            className={styles.audioRange}
            aria-label={label}
          />
        </div>
        <span className={styles.audioTime}>{formatDuration(displayTime)}</span>
      </div>

      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        className={styles.audioElement}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          setCurrentTime(0)
        }}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
      />
    </div>
  )
}

export default function ChatPanel({ conversationId, onBack, onRead, embedded = false }) {
  const { t } = useTranslation()
  const user = useSelector((state) => state.auth.user)
  const myId = user?.id

  const [conversation, setConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [composerError, setComposerError] = useState('')
  const [sending, setSending] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [isUploadingMedia, setIsUploadingMedia] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)

  const socketRef = useRef(null)
  const endRef = useRef(null)
  const inputRef = useRef(null)
  const fileInputRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const recordSecondsRef = useRef(0)
  const discardRef = useRef(false)
  const autoSendRef = useRef(false)

  const scrollToBottom = useCallback(() => {
    if (endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  const appendMessage = useCallback((message) => {
    if (!message?.id) return
    setMessages((prev) => {
      if (prev.some((item) => item.id === message.id)) return prev
      return [...prev, message]
    })
  }, [])

  const clearRecordingTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const stopMicrophoneStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [])

  const uploadVoice = useCallback(
    async (blob, durationSeconds, mimeType) => {
      if (!conversationId) return
      const extension = getAudioExtension(mimeType)
      const formData = new FormData()
      formData.append('audio', blob, `voice-${Date.now()}.${extension}`)
      formData.append('duration', String(Math.max(1, Math.round(durationSeconds))))

      setIsUploadingMedia(true)
      setComposerError('')
      try {
        const { data } = await sendAudioMessageApi(conversationId, formData)
        if (data.message) appendMessage(data.message)
        scrollToBottom()
      } catch (err) {
        setComposerError(getErrorMessage(err))
      } finally {
        setIsUploadingMedia(false)
      }
    },
    [appendMessage, conversationId, scrollToBottom]
  )

  const startRecording = useCallback(async () => {
    if (isRecording || isUploadingMedia || sending) return

    setComposerError('')

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setComposerError(t('chat.voiceUnsupported'))
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mimeType = getSupportedMimeType()
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)

      mediaRecorderRef.current = recorder
      chunksRef.current = []
      discardRef.current = false
      autoSendRef.current = false
      recordSecondsRef.current = 0

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onstop = () => {
        clearRecordingTimer()
        const shouldDiscard = discardRef.current
        const shouldSend = autoSendRef.current
        const elapsed = recordSecondsRef.current
        const chunks = chunksRef.current
        const recordedType = recorder.mimeType || mimeType || 'audio/webm'

        stopMicrophoneStream()
        setIsRecording(false)
        setRecordSeconds(0)
        chunksRef.current = []
        discardRef.current = false
        autoSendRef.current = false

        if (shouldDiscard || !shouldSend) return
        if (!chunks.length) {
          setComposerError(t('chat.voiceEmpty'))
          return
        }

        const blob = new Blob(chunks, { type: recordedType.split(';')[0] })
        uploadVoice(blob, Math.max(1, elapsed), recordedType)
      }

      recorder.onerror = () => {
        clearRecordingTimer()
        stopMicrophoneStream()
        setIsRecording(false)
        setRecordSeconds(0)
        setComposerError(t('chat.voiceFailed'))
      }

      recorder.start()
      setIsRecording(true)
      setRecordSeconds(0)

      timerRef.current = setInterval(() => {
        recordSecondsRef.current += 1
        setRecordSeconds(recordSecondsRef.current)

        if (recordSecondsRef.current >= MAX_RECORDING_SECONDS && mediaRecorderRef.current?.state === 'recording') {
          autoSendRef.current = true
          mediaRecorderRef.current.stop()
        }
      }, 1000)
    } catch (err) {
      stopMicrophoneStream()
      setIsRecording(false)
      setRecordSeconds(0)
      setComposerError(
        err?.name === 'NotAllowedError' || err?.name === 'SecurityError'
          ? t('chat.microphoneDenied')
          : t('chat.voiceFailed')
      )
    }
  }, [
    clearRecordingTimer,
    isRecording,
    isUploadingMedia,
    sending,
    stopMicrophoneStream,
    t,
    uploadVoice
  ])

  const stopAndSendRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current
    if (!recorder || recorder.state === 'inactive') return
    autoSendRef.current = true
    discardRef.current = false
    recorder.stop()
  }, [])

  const cancelRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current
    clearRecordingTimer()
    discardRef.current = true
    autoSendRef.current = false

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
    } else {
      stopMicrophoneStream()
      setIsRecording(false)
      setRecordSeconds(0)
    }
  }, [clearRecordingTimer, stopMicrophoneStream])

  useEffect(() => {
    let cancelled = false

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true)
    setError(null)
    setComposerError('')
    setInput('')
    setShowEmojiPicker(false)
    setMessages([])
    setConversation(null)

    ;(async () => {
      try {
        const [{ data: conversationData }, { data: messagesData }] = await Promise.all([
          getConversationApi(conversationId),
          getMessagesApi(conversationId)
        ])
        if (cancelled) return
        setConversation(conversationData.conversation)
        setMessages(messagesData.messages || [])
        markConversationReadApi(conversationId)
          .then(() => onRead?.())
          .catch(() => {})
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err))
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [conversationId, onRead])

  useEffect(() => {
    if (!conversationId || !myId || !env.socketBaseUrl) return undefined

    const socket = io(env.socketBaseUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true
    })

    socket.on('connect', () => {
      socket.emit('join_conversation', { conversationId })
    })

    socket.on('message:new', ({ message } = {}) => {
      appendMessage(message)
      if (message && String(message.senderId) !== String(myId)) {
        markConversationReadApi(conversationId)
          .then(() => onRead?.())
          .catch(() => {})
      }
    })

    socket.on('conversation:deleted', ({ conversationId: deletedId } = {}) => {
      if (!deletedId || String(deletedId) === String(conversationId)) {
        onBack?.()
      }
    })

    socketRef.current = socket

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [appendMessage, conversationId, myId, onBack, onRead])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    return () => {
      clearRecordingTimer()
      stopMicrophoneStream()
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        discardRef.current = true
        mediaRecorderRef.current.stop()
      }
    }
  }, [clearRecordingTimer, stopMicrophoneStream])

  const handleSend = async (event) => {
    event.preventDefault()
    const text = input.trim()
    if (!text || !conversationId || sending || isRecording || isUploadingMedia) return

    setSending(true)
    setComposerError('')
    try {
      const { data } = await sendMessageApi(conversationId, { text })
      if (data.message) appendMessage(data.message)
      setInput('')
      setShowEmojiPicker(false)
      scrollToBottom()
    } catch (err) {
      setComposerError(getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !conversationId) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setComposerError(t('chat.invalidImage'))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setComposerError(t('chat.imageTooLarge'))
      return
    }

    const formData = new FormData()
    formData.append('image', file)

    setIsUploadingMedia(true)
    setComposerError('')
    try {
      const { data } = await sendImageMessageApi(conversationId, formData)
      if (data.message) appendMessage(data.message)
      scrollToBottom()
    } catch (err) {
      setComposerError(getErrorMessage(err))
    } finally {
      setIsUploadingMedia(false)
    }
  }

  const handleEmojiSelect = (emoji) => {
    setInput((prev) => `${prev}${emoji}`)
    setShowEmojiPicker(false)
    inputRef.current?.focus()
  }

  const isBusy = sending || isUploadingMedia || isRecording

  if (isLoading) {
    return (
      <div className={`${styles.panel} ${embedded ? styles.embedded : ''}`}>
        <div className={styles.skeleton}>{t('chat.loading')}</div>
      </div>
    )
  }

  if (error && !conversation) {
    return (
      <div className={`${styles.panel} ${embedded ? styles.embedded : ''}`}>
        <div className={styles.errorState}>
          <FiAlertCircle className={styles.errorIcon} aria-hidden="true" />
          <h2 className={styles.errorTitle}>{t('chat.error.title')}</h2>
          <p className={styles.errorText}>{error}</p>
          <Button to="/messages" variant="primary">
            {t('messages.backToInbox')}
          </Button>
        </div>
      </div>
    )
  }

  const other = conversation?.farmer || {}
  const ad = conversation?.ad

  return (
    <div className={`${styles.panel} ${embedded ? styles.embedded : ''}`}>
      <header className={styles.header}>
        {onBack && (
          <button type="button" className={styles.backBtn} onClick={onBack} aria-label={t('chat.back')}>
            <FiArrowLeft aria-hidden="true" />
          </button>
        )}

        <div className={styles.headerInfo}>
          <div className={styles.avatar}>
            {other.avatar ? (
              <img src={other.avatar} alt="" className={styles.avatarImg} />
            ) : (
              <FiUser className={styles.avatarIcon} aria-hidden="true" />
            )}
          </div>

          <div className={styles.headerText}>
            <h2 className={styles.headerTitle}>{other.name || t('messages.farmer')}</h2>
            {ad ? (
              <Link to={`/ads/${ad.id}`} className={styles.adLink}>
                <FiTag aria-hidden="true" />
                <span>{t('messages.aboutAd', { name: ad.name })}</span>
              </Link>
            ) : (
              <span className={styles.headerSub}>{t('chat.title')}</span>
            )}
          </div>
        </div>

        {ad?.image && <img src={ad.image} alt="" className={styles.adThumb} />}
      </header>

      <div className={styles.messages}>
        {messages.length === 0 && (
          <div className={styles.empty}>
            <FiClock aria-hidden="true" />
            <p>{t('chat.noMessages')}</p>
          </div>
        )}

        {messages.map((message) => {
          const isMine = myId && String(message.senderId) === String(myId)
          const audioUrl = message.type === 'audio' ? message.mediaUrls?.[0] : null
          const imageUrl = message.type === 'image' ? message.mediaUrls?.[0] : null

          return (
            <div
              key={message.id}
              className={`${styles.messageWrap} ${isMine ? styles.mineWrap : styles.theirsWrap}`}
            >
              {!isMine && (
                <span className={styles.senderName}>
                  {message.sender?.name || other.name || t('messages.farmer')}
                </span>
              )}

              <div
                className={`${styles.bubble} ${isMine ? styles.mine : styles.theirs} ${
                  message.type === 'audio' ? styles.audioBubble : ''
                }`}
              >
                {audioUrl && (
                  <AudioMessage
                    src={audioUrl}
                    duration={message.duration}
                    isMine={isMine}
                    label={t('chat.playVoice')}
                  />
                )}

                {imageUrl && (
                  <a href={imageUrl} target="_blank" rel="noreferrer" className={styles.imageLink}>
                    <img src={imageUrl} alt={t('chat.photo')} className={styles.messageImage} />
                  </a>
                )}

                {!audioUrl && !imageUrl && message.text}
              </div>

              <span className={styles.time}>{formatMessageTime(message.createdAt)}</span>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <div className={styles.composerArea}>
        {composerError && (
          <div className={styles.composerError} role="alert">
            <FiAlertCircle aria-hidden="true" />
            <span>{composerError}</span>
          </div>
        )}

        <form className={styles.form} onSubmit={handleSend} noValidate>
        {isRecording ? (
          <div className={styles.recordingBar}>
            <span className={styles.recordingDot} aria-hidden="true" />
            <span className={styles.recordingText}>{t('chat.recording')}</span>
            <span className={styles.recordingTime}>{formatDuration(recordSeconds)}</span>
            <button
              type="button"
              className={styles.cancelRecordingBtn}
              onClick={cancelRecording}
              aria-label={t('chat.cancelRecording')}
            >
              <FiX aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className={styles.composer}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy || !conversation}
              aria-label={t('chat.attachImage')}
              title={t('chat.attachImage')}
            >
              <FiPaperclip aria-hidden="true" />
            </button>

            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              disabled={isBusy || !conversation}
              aria-label={t('chat.emoji')}
              title={t('chat.emoji')}
              aria-expanded={showEmojiPicker}
            >
              <FiSmile aria-hidden="true" />
            </button>

            <input
              ref={inputRef}
              type="text"
              className={styles.input}
              placeholder={t('chat.typeMessage')}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={!conversation || sending || isUploadingMedia}
            />

            <button
              type="button"
              className={styles.iconBtn}
              onClick={startRecording}
              disabled={isBusy || !conversation}
              aria-label={t('chat.recordVoice')}
              title={t('chat.recordVoice')}
            >
              <FiMic aria-hidden="true" />
            </button>

            {showEmojiPicker && (
              <div className={styles.emojiPopover} role="dialog" aria-label={t('chat.emoji')}>
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className={styles.emojiOption}
                    onClick={() => handleEmojiSelect(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={styles.fileInput}
          onChange={handleImageChange}
        />

        {isRecording ? (
          <button
            type="button"
            className={styles.sendBtn}
            onClick={stopAndSendRecording}
            aria-label={t('chat.sendVoice')}
            title={t('chat.sendVoice')}
          >
            <FiSend aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={!input.trim() || isBusy || !conversation}
            aria-label={t('chat.send')}
            title={t('chat.send')}
          >
            <FiSend aria-hidden="true" />
          </button>
        )}
        </form>
      </div>
    </div>
  )
}
