import styles from './Avatar.module.css'

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

/**
 * Shows `src` as a photo when available, otherwise falls back to an
 * initials badge — no external image service, no broken images.
 */
export default function Avatar({ name, src, size = 48 }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.36) }

  if (src) {
    return <img src={src} alt={name ?? ''} className={styles.avatar} style={style} />
  }

  return (
    <span className={styles.avatar} style={style} aria-hidden="true">
      {getInitials(name)}
    </span>
  )
}
