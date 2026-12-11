import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import { calculateClassAnalytics } from '@/utils/calculations'
import type { ExamConfiguration, Institution, StudentPortfolio } from '@/types/domain'

export function ClassAnalyticsChart({
  portfolios,
  examConfigs,
  institution,
}: {
  portfolios: StudentPortfolio[]
  examConfigs: ExamConfiguration[]
  institution: Institution
}) {
  const analytics = calculateClassAnalytics(portfolios, examConfigs, institution)

  const subjectChartData = analytics.subjectStats.map((s) => ({
    name: s.subject.name,
    average: s.average !== null ? Number(s.average.toFixed(1)) : 0,
  }))

  const skillChartData = analytics.skillStats.map((s) => ({
    name: s.skill.name.replace('Mathematical Skills', 'Math Skills').replace('Creative Skills', 'Creative'),
    Excellent: s.excellent,
    Good: s.good,
    'Needs Improvement': s.needsImprovement,
  }))

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <GlassCard>
        <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
          Subject-wise Class Average (%)
        </h3>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subjectChartData}>
              <CartesianGrid strokeDasharray="2 5" vertical={false} stroke="rgba(64,82,44,0.12)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#77806e' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#77806e' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="average" fill="#85bc32" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard>
        <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
          Skill Development Distribution
        </h3>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={skillChartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={92} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Excellent" stackId="a" fill="#76a92a" />
              <Bar dataKey="Good" stackId="a" fill="#b8c4aa" />
              <Bar dataKey="Needs Improvement" stackId="a" fill="#c98b35" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
