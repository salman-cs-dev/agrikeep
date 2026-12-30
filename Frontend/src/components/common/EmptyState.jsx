import Button from './Button'
import styles from './EmptyState.module.css'

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className={styles.wrapper}>
      <span className={styles.iconCircle}>
        <Icon aria-hidden="true" />
      </span>
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {actionLabel &&
        (actionTo ? (
          <Button to={actionTo} variant="primary">
            {actionLabel}
          </Button>
        ) : (
          <Button type="button" variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        ))}
    </div>
  )
}
