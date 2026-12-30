import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FiX } from 'react-icons/fi'
import { FaCalculator } from 'react-icons/fa'
import styles from './FloatingCalculator.module.css'

function calculate(a, b, operator) {
  switch (operator) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '×':
      return a * b
    case '÷':
      return b === 0 ? null : a / b
    default:
      return b
  }
}

function formatValue(value) {
  if (value === null || !Number.isFinite(value)) return 'Error'
  const rounded = Math.round(value * 1e10) / 1e10
  return String(rounded)
}

/**
 * Always-mounted inside AppLayout so the calculator's state survives
 * closing the popup and navigating between pages — only the AC button resets it.
 */
export default function FloatingCalculator() {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState(null)
  const [operator, setOperator] = useState(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  const inputDigit = (digit) => {
    if (display === 'Error' || waitingForOperand) {
      setDisplay(digit)
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? digit : display + digit)
    }
  }

  const inputDecimal = () => {
    if (display === 'Error' || waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
    } else if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  const handleClear = () => {
    setDisplay('0')
    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(false)
  }

  const handleBackspace = () => {
    if (waitingForOperand || display === 'Error') return
    setDisplay(display.length > 1 ? display.slice(0, -1) : '0')
  }

  const handlePercent = () => {
    if (display === 'Error') return
    setDisplay(formatValue(parseFloat(display) / 100))
  }

  const handleOperator = (nextOperator) => {
    if (display === 'Error') return
    const inputValue = parseFloat(display)

    if (previousValue !== null && operator && !waitingForOperand) {
      const result = calculate(previousValue, inputValue, operator)
      setDisplay(formatValue(result))
      setPreviousValue(result)
    } else {
      setPreviousValue(inputValue)
    }

    setOperator(nextOperator)
    setWaitingForOperand(true)
  }

  const handleEquals = () => {
    if (display === 'Error' || previousValue === null || operator === null) return
    const result = calculate(previousValue, parseFloat(display), operator)
    setDisplay(formatValue(result))
    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(true)
  }

  const expression = previousValue !== null && operator ? `${formatValue(previousValue)} ${operator}` : ''

  return (
    <>
      <button
        type="button"
        className={styles.fab}
        onClick={() => setIsOpen(true)}
        aria-label={t('common.calculator.openLabel')}
      >
        <FaCalculator aria-hidden="true" />
      </button>

      {isOpen && (
        <div className={styles.overlay} onClick={() => setIsOpen(false)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="floating-calculator-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.header}>
              <h2 id="floating-calculator-title" className={styles.title}>
                {t('common.calculator.title')}
              </h2>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setIsOpen(false)}
                aria-label={t('common.calculator.closeLabel')}
              >
                <FiX aria-hidden="true" />
              </button>
            </div>

            <div className={styles.display}>
              <span className={styles.expression}>{expression}</span>
              <span className={styles.value}>{display}</span>
            </div>

            <div className={styles.keypad}>
              <button type="button" className={`${styles.key} ${styles.keyClear}`} onClick={handleClear}>
                AC
              </button>
              <button type="button" className={styles.key} onClick={handleBackspace}>
                ⌫
              </button>
              <button type="button" className={styles.key} onClick={handlePercent}>
                %
              </button>
              <button
                type="button"
                className={`${styles.key} ${styles.keyOperator} ${operator === '÷' && waitingForOperand ? styles.keyActive : ''}`}
                onClick={() => handleOperator('÷')}
              >
                ÷
              </button>

              <button type="button" className={styles.key} onClick={() => inputDigit('7')}>
                7
              </button>
              <button type="button" className={styles.key} onClick={() => inputDigit('8')}>
                8
              </button>
              <button type="button" className={styles.key} onClick={() => inputDigit('9')}>
                9
              </button>
              <button
                type="button"
                className={`${styles.key} ${styles.keyOperator} ${operator === '×' && waitingForOperand ? styles.keyActive : ''}`}
                onClick={() => handleOperator('×')}
              >
                ×
              </button>

              <button type="button" className={styles.key} onClick={() => inputDigit('4')}>
                4
              </button>
              <button type="button" className={styles.key} onClick={() => inputDigit('5')}>
                5
              </button>
              <button type="button" className={styles.key} onClick={() => inputDigit('6')}>
                6
              </button>
              <button
                type="button"
                className={`${styles.key} ${styles.keyOperator} ${operator === '-' && waitingForOperand ? styles.keyActive : ''}`}
                onClick={() => handleOperator('-')}
              >
                −
              </button>

              <button type="button" className={styles.key} onClick={() => inputDigit('1')}>
                1
              </button>
              <button type="button" className={styles.key} onClick={() => inputDigit('2')}>
                2
              </button>
              <button type="button" className={styles.key} onClick={() => inputDigit('3')}>
                3
              </button>
              <button
                type="button"
                className={`${styles.key} ${styles.keyOperator} ${operator === '+' && waitingForOperand ? styles.keyActive : ''}`}
                onClick={() => handleOperator('+')}
              >
                +
              </button>

              <button type="button" className={`${styles.key} ${styles.keyZero}`} onClick={() => inputDigit('0')}>
                0
              </button>
              <button type="button" className={styles.key} onClick={inputDecimal}>
                .
              </button>
              <button type="button" className={`${styles.key} ${styles.keyEquals}`} onClick={handleEquals}>
                =
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
