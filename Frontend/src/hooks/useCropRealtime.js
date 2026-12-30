import { useEffect } from 'react'
import io from 'socket.io-client'
import env from '@/config/env'

const CROP_EVENTS = [
  'crop:updated',
  'crop:expense:added',
  'crop:sale:added',
  'crop:sale-payment:added',
  'crop:partnership:request',
  'crop:partnership:accepted',
  'crop:partnership:rejected',
  'crop:partnership:cancelled',
  'crop:partnership:ended',
]

export default function useCropRealtime(enabled, onEvent) {
  useEffect(() => {
    if (!enabled || !env.socketBaseUrl || typeof onEvent !== 'function') return undefined

    const socket = io(env.socketBaseUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    })

    const handleEvent = (payload) => onEvent(payload)

    CROP_EVENTS.forEach((event) => socket.on(event, handleEvent))

    return () => {
      CROP_EVENTS.forEach((event) => socket.off(event, handleEvent))
      socket.disconnect()
    }
  }, [enabled, onEvent])
}
