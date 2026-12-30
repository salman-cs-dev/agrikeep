import styles from './Skeleton.module.css'

export default function Skeleton({
  width = '100%',
  height = '1rem',
  radius = '6px',
  circle = false,
  variant = 'light',
  className = '',
  style,
}) {
  return (
    <span
      aria-hidden="true"
      className={`${styles.skeleton} ${variant === 'dark' ? styles.dark : ''} ${className}`}
      style={{
        width,
        height,
        borderRadius: circle ? '50%' : radius,
        ...style,
      }}
    />
  )
}
