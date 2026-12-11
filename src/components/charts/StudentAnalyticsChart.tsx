import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  OFFICIAL_SUBJECTS,
  type ExamCode,
  type ExamConfiguration,
  type StudentPortfolio,
  type SubjectCode,
} from '@/types/domain'
import {
  calculateExamPercentage,
  calculateSubjectPercentage,
} from '@/utils/calculations'

export function StudentAnalyticsChart({
  portfolio,
  examConfigs,
}: {
  portfolio: StudentPortfolio
  examConfigs: ExamConfiguration[]
}) {
  const subjectData = OFFICIAL_SUBJECTS.map((sub) => {
    const res = calculateSubjectPercentage(portfolio, sub.code as SubjectCode, examConfigs)
    const val = res.percentage !== null ? Math.round(res.percentage) : 0
    return {
      name: sub.name.replace('Mathematics', 'Math').replace('Computer', 'Comp'),
      percentage: val,
      label: res.percentage !== null ? `${val}%` : '—',
    }
  })

  const examTrendData = OFFICIAL_EXAMS.map((exam) => {
    const res = calculateExamPercentage(portfolio, exam.code as ExamCode, examConfigs)
    const val = res.percentage !== null ? Math.round(res.percentage) : 0
    return {
      name: exam.name,
      percentage: val,
      label: res.percentage !== null ? `${val}%` : '—',
    }
  })

  const behaviourData = OFFICIAL_BEHAVIOUR_PARAMETERS.map((param) => {
    const found = portfolio.behaviour.find((b) => b.parameterCode === param.code)
    const val = found?.rating ?? 0
    return {
      parameter: param.name
        .replace('Classroom Participation', 'Participation')
        .replace('Communication Skills', 'Communication')
        .replace('Homework Completion', 'Homework'),
      rating: val,
      label: found?.rating !== null && found?.rating !== undefined ? `${val}` : '—',
    }
  })

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <GlassCard padding="md">
        <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
          Subject-wise Performance (%)
        </h3>
        <div className="mt-4 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subjectData} margin={{ top: 18, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 5" vertical={false} stroke="rgba(64,82,44,0.12)" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="percentage" fill="#85bc32" radius={[6, 6, 0, 0]}>
                <LabelList
                  dataKey="label"
                  position="insideTop"
                  fill="#35451f"
                  fontSize={11}
                  fontWeight={600}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard padding="md">
        <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
          Examination Histogram (%)
        </h3>
        <div className="mt-4 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={examTrendData} margin={{ top: 18, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 5" vertical={false} stroke="rgba(64,82,44,0.12)" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="percentage" fill="#85bc32" radius={[6, 6, 0, 0]}>
                <LabelList
                  dataKey="label"
                  position="insideTop"
                  fill="#35451f"
                  fontSize={11}
                  fontWeight={600}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard padding="md" className="lg:col-span-2">
        <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
          Behaviour &amp; Personality Histogram (1–10 Scale)
        </h3>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={behaviourData} margin={{ top: 18, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 5" vertical={false} stroke="rgba(64,82,44,0.12)" />
              <XAxis dataKey="parameter" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="rating" fill="#85bc32" radius={[6, 6, 0, 0]}>
                <LabelList
                  dataKey="label"
                  position="insideTop"
                  fill="#35451f"
                  fontSize={12}
                  fontWeight={600}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
