import { useEffect, useId, useRef, useState } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import styles from './SelectField.module.css'

/**
 * Custom dropdown (not a native <select>) so the open panel can be capped to
 * a fixed height — long option lists (e.g. cities) show ~6 rows and scroll
 * for the rest instead of taking over the screen.
 * Controlled: pass `value`/`onChange` directly, or via react-hook-form's
 * <Controller render={({ field }) => <SelectField {...field} ... />} />.
 */
export default function SelectField({
  label,
  icon: Icon,
  error,
  options,
  placeholder,
  value,
  onChange,
  onBlur,
  name,
  className = '',
}) {
  const id = useId()
  const rootRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined

    const close = () => {
      setIsOpen(false)
      onBlur?.()
    }
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) close()
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onBlur])

  const selectedOption = options.find((option) => option.value === value)

  const handleSelect = (optionValue) => {
    onChange?.(optionValue)
    setIsOpen(false)
  }

  return (
    <div className={`${styles.field} ${className}`} ref={rootRef}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <div className={styles.wrap}>
        <button
          type="button"
          id={id}
          name={name}
          className={`${styles.trigger} ${error ? styles.hasError : ''}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          {Icon && <Icon className={styles.icon} aria-hidden="true" />}
          <span className={`${styles.value} ${!selectedOption ? styles.placeholder : ''}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <FiChevronDown className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`} aria-hidden="true" />
        </button>

        {isOpen && (
          <ul className={styles.panel} role="listbox" aria-label={label || placeholder}>
            {options.map((option) => (
              <li key={option.value} role="option" aria-selected={option.value === value}>
                <button
                  type="button"
                  className={`${styles.option} ${option.value === value ? styles.optionSelected : ''}`}
                  onClick={() => handleSelect(option.value)}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
