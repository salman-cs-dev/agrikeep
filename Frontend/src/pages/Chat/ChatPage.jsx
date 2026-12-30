import { useNavigate, useParams } from 'react-router-dom'
import ChatPanel from '@/components/chat/ChatPanel'
import styles from './ChatPage.module.css'

export default function ChatPage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <ChatPanel
          conversationId={conversationId}
          onBack={() => navigate('/messages', { replace: true })}
        />
      </div>
    </div>
  )
}
