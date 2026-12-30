import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { FiX } from 'react-icons/fi'
import heroImage from '@/assets/images/hero-image.jpg'
import styles from './AwarenessPopup.module.css'

const AWARENESS_POINTS = [
  'صحت مند فصل سے معیاری بیج منتخب کریں۔',
  'بیج کو اچھی طرح خشک کرکے محفوظ رکھیں۔',
  'بیج کو نمی، کیڑوں اور چوہوں سے بچائیں۔',
  'اگلی فصل سے پہلے بیج کی اگاؤ کی صلاحیت چیک کریں۔',
  'زمین کی زرخیزی کے لیے فصلوں کی تبدیلی اپنائیں۔',
  'غیر ضروری کھاد اور پانی کے استعمال سے بچیں۔',
]

/**
 * Farmer awareness popup shown once when the app shell loads.
 * Uses a portal so it always sits above the app chrome, locks page scroll
 * while open, and closes on the X, backdrop click, or Escape.
 */
export default function AwarenessPopup({ open, onClose }) {
  const closeButtonRef = useRef(null)
  const previousFocusRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    previousFocusRef.current = document.activeElement
    closeButtonRef.current?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      previousFocusRef.current?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="awareness-popup-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="بند کریں"
        >
          <FiX aria-hidden="true" />
        </button>

        <div className={styles.imagePane}>
          <img src={heroImage} alt="" className={styles.image} />
          <div className={styles.imageOverlay} aria-hidden="true" />
        </div>

        <div className={styles.contentPane} dir="rtl" lang="ur">
          <p className={styles.eyebrow}>کسان آگاہی</p>
          <h2 id="awareness-popup-title" className={styles.title}>
            اپنا بیج، اپنی بچت، اپنی زمین کی حفاظت
          </h2>

          <ol className={styles.list}>
            {AWARENESS_POINTS.map((point, index) => (
              <li key={point} className={styles.listItem}>
                <span className={styles.number} aria-hidden="true">
                  {index + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ol>

          <p className={styles.closing}>آج کی سمجھداری، کل کی خوشحالی!</p>
        </div>
      </div>
    </div>,
    document.body,
  )
}
