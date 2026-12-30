import { BarChart, Bar, XAxis, ResponsiveContainer, LabelList, Cell } from 'recharts'
import styles from './AnimalExpenseBarChart.module.css'

export default function AnimalExpenseBarChart({ data, currency }) {
  return (
    <div className={styles.wrapper}>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 32, right: 8, left: 8, bottom: 8 }}>
          <XAxis
            dataKey="label"
            tick={{ fill: 'rgba(27,31,26,0.6)', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(27,31,26,0.15)' }}
            tickLine={false}
          />
          <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={40} isAnimationActive={false}>
            {data.map((entry) => (
              <Cell key={entry.label} fill="#4caf50" />
            ))}
            <LabelList
              dataKey="amount"
              position="top"
              formatter={(value) => `${currency} ${value.toLocaleString()}`}
              fill="#1b1f1a"
              fontSize={10}
              fontWeight={700}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
