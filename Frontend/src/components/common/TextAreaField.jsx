import { useId } from 'react'
import styles from './TextAreaField.module.css'

/**
 * Labeled textarea for react-hook-form: spread `register(...)` onto it directly.
 * `hint` renders as a small note under the field (e.g. a live word counter).
 */
export default function TextAreaField({ label, error, hint, className = '', ...textareaProps }) {
  const id = useId()

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`${styles.textarea} ${error ? styles.hasError : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...textareaProps}
      />
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  )
}
