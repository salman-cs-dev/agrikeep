import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import styles from './ExpenseDonutChart.module.css'

export default function ExpenseDonutChart({ amountLabel, percent, percentLabel }) {
  const data = [
    { name: 'used', value: percent },
    { name: 'remaining', value: Math.max(0, 100 - percent) },
  ]

  return (
    <div className={styles.wrapper}>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            innerRadius="75%"
            outerRadius="100%"
            startAngle={90}
            endAngle={-270}
            stroke="none"
            isAnimationActive={false}
          >
            <Cell fill="#4caf50" />
            <Cell fill="rgba(27,31,26,0.08)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className={styles.center}>
        <p className={styles.amount}>{amountLabel}</p>
        <p className={styles.percent}>{percentLabel}</p>
      </div>
    </div>
  )
}
