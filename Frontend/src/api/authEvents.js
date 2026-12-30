// Lets the plain axios module (outside the React tree) tell the app that the
// session is no longer valid, without prop-drilling or importing Redux here.
const listeners = new Set()
const sessionExpiredListeners = new Set()

export function onUnauthorized(handler) {
  listeners.add(handler)
  return () => listeners.delete(handler)
}

export function emitUnauthorized() {
  listeners.forEach((handler) => handler())
}

export function onSessionExpired(handler) {
  sessionExpiredListeners.add(handler)
  return () => sessionExpiredListeners.delete(handler)
}

export function emitSessionExpired() {
  sessionExpiredListeners.forEach((handler) => handler())
}
