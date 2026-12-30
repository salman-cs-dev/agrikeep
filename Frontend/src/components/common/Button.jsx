import { Link } from 'react-router-dom'
import styles from './Button.module.css'

/**
 * Shared pill button used across the app.
 * Renders a router <Link> when `to` is given, otherwise a <button>.
 */
export default function Button({
  variant = 'primary',
  to,
  icon: Icon,
  fullWidth = false,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    styles.button,
    styles[variant],
    fullWidth ? styles.fullWidth : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {Icon && <Icon className={styles.icon} aria-hidden="true" />}
      <span>{children}</span>
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  )
}
