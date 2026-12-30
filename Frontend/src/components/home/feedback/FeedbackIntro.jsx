import { useTranslation } from 'react-i18next'
import { FiMessageCircle } from 'react-icons/fi'
import { FaLeaf, FaShieldAlt, FaUsers } from 'react-icons/fa'
import styles from './FeedbackIntro.module.css'

export default function FeedbackIntro() {
  const { t } = useTranslation()

  const benefits = [
    { icon: FaLeaf, key: 'experience' },
    { icon: FaShieldAlt, key: 'issues' },
    { icon: FaUsers, key: 'farmer' },
  ]

  return (
    <aside className={styles.panel} aria-hidden="true">
      <div className={styles.glow} />

      <div className={styles.top}>
        <span className={styles.iconChip}>
          <FiMessageCircle aria-hidden="true" />
        </span>

        <h2 className={styles.heading}>
          {t('feedback.intro.headingLine1')}
          <br />
          <span className={styles.headingAccent}>{t('feedback.intro.headingLine2')}</span>
        </h2>
        <span className={styles.headingRule} />

        <p className={styles.description}>{t('feedback.intro.description')}</p>

        <ul className={styles.benefits}>
          {benefits.map(({ icon: Icon, key }) => (
            <li className={styles.benefitRow} key={key}>
              <span className={styles.benefitIcon}>
                <Icon aria-hidden="true" />
              </span>
              <span>
                <span className={styles.benefitTitle}>{t(`feedback.intro.benefits.${key}.title`)}</span>
                <span className={styles.benefitDescription}>
                  {t(`feedback.intro.benefits.${key}.description`)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.scene}>
        <span className={styles.chevrons}>
          <span>&lt;</span>
          <span>&lt;</span>
        </span>

        <svg
          className={styles.sceneSvg}
          viewBox="0 0 400 220"
          preserveAspectRatio="xMidYMax slice"
          focusable="false"
        >
          <path d="M0 130 C 70 90, 140 150, 220 110 S 340 70, 400 110 L 400 220 L 0 220 Z" fill="#cfe8bd" />
          <path d="M0 160 C 90 130, 170 175, 260 145 S 360 120, 400 150 L 400 220 L 0 220 Z" fill="#a9d78c" />
          <path d="M0 190 C 100 170, 200 205, 300 180 S 370 175, 400 190 L 400 220 L 0 220 Z" fill="#7cbf5c" />

          <g>
            <circle cx="55" cy="150" r="14" fill="#4a7c3f" />
            <rect x="52" y="150" width="6" height="14" fill="#6b4a2f" />
            <circle cx="335" cy="145" r="16" fill="#4a7c3f" />
            <rect x="331" y="145" width="7" height="16" fill="#6b4a2f" />
            <circle cx="365" cy="160" r="11" fill="#5c9146" />
            <rect x="362" y="160" width="5" height="11" fill="#6b4a2f" />
          </g>

          <g transform="translate(150 118)">
            <rect x="0" y="20" width="60" height="34" fill="#f4e7cf" />
            <polygon points="-6,20 30,-6 66,20" fill="#8a5a3b" />
            <rect x="22" y="32" width="16" height="22" fill="#6b4a2f" />
            <circle cx="70" cy="30" r="9" fill="#e9dcc3" />
            <rect x="64" y="30" width="12" height="26" fill="#e9dcc3" />
            <polygon points="64,30 70,16 76,30" fill="#8a5a3b" />
          </g>

          <g fill="#7cbf5c" opacity="0.7">
            <circle cx="30" cy="205" r="2.5" />
            <circle cx="60" cy="198" r="2" />
            <circle cx="120" cy="208" r="2.5" />
            <circle cx="260" cy="200" r="2" />
            <circle cx="300" cy="210" r="2.5" />
          </g>
        </svg>
      </div>
    </aside>
  )
}
