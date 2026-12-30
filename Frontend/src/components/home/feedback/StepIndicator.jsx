import { Fragment } from 'react'
import { FiCheck } from 'react-icons/fi'
import styles from './StepIndicator.module.css'

export default function StepIndicator({ steps, currentStep }) {
  return (
    <div className={styles.stepper}>
      {steps.map((label, index) => {
        const stepNumber = index + 1
        const isCompleted = stepNumber < currentStep
        const isActive = stepNumber === currentStep

        return (
          <Fragment key={label}>
            {index > 0 && (
              <span className={`${styles.line} ${stepNumber <= currentStep ? styles.lineActive : ''}`} />
            )}
            <div className={styles.stepItem}>
              <span className={`${styles.circle} ${isActive || isCompleted ? styles.circleActive : ''}`}>
                {isCompleted ? <FiCheck aria-hidden="true" /> : stepNumber}
              </span>
              <span className={`${styles.stepLabel} ${isActive ? styles.stepLabelActive : ''}`}>{label}</span>
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
