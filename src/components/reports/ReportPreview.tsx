import { Download, X } from 'lucide-react'
import { GlassButton } from '@/components/ui/GlassButton'
import { buildOfficialPortfolioModel } from '@/services/pdfOfficial'
import teacherSignature from '@/assets/teacher-signature.png?inline'
import {
  OFFICIAL_EXAMS,
  OFFICIAL_SECTIONS,
  SKILL_CATEGORIES,
  type StudentPortfolio,
} from '@/types/domain'

export function ReportPreview({
  open,
  onClose,
  portfolio,
  onDownload,
}: {
  open: boolean
  onClose: () => void
  portfolio: StudentPortfolio
  onDownload: () => void
}) {
  if (!open) return null
  const model = buildOfficialPortfolioModel(portfolio)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Official portfolio preview"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div>
            <div className="text-sm font-semibold text-slate-900">
              Official Portfolio Preview — {portfolio.studentName}
            </div>
            <div className="text-xs text-slate-500">
              Strict school reference format (10 sections)
            </div>
          </div>
          <div className="flex items-center gap-2">
            <GlassButton size="sm" variant="primary" onClick={onDownload}>
              <Download size={14} strokeWidth={1.5} />
              Download PDF
            </GlassButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 cursor-pointer"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="official-portfolio-sheet overflow-y-auto p-8 text-sm leading-relaxed text-slate-900">
          {/* Section 1 */}
          <h2 className="text-base font-bold text-slate-900">1. {OFFICIAL_SECTIONS[0].title}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-[13px]">
            {model.personalInfo.map((item) => (
              <li key={item.label}>
                {item.label}: {item.value}
              </li>
            ))}
          </ul>

          <hr className="my-5 border-slate-200" />

          {/* Section 2 */}
          <h2 className="text-base font-bold text-slate-900">2. {OFFICIAL_SECTIONS[1].title}</h2>
          <table className="mt-2 w-full border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-slate-300 text-left">
                <th className="py-1.5 font-semibold">Subject</th>
                {OFFICIAL_EXAMS.map((e) => (
                  <th key={e.code} className="py-1.5 text-center font-semibold">
                    {e.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {model.academicRows.map((row) => (
                <tr key={row[0]} className="border-b border-slate-200">
                  <td className="py-1.5">{row[0]}</td>
                  {row.slice(1).map((val, idx) => (
                    <td key={idx} className="py-1.5 text-center tabular-nums">
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <hr className="my-5 border-slate-200" />

          {/* Section 3 */}
          <h2 className="text-base font-bold text-slate-900">3. {OFFICIAL_SECTIONS[2].title}</h2>
          <table className="mt-2 w-full border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-slate-300 text-left">
                <th className="w-28 py-1.5 font-semibold">Month</th>
                <th className="py-1.5 font-semibold">Academic Progress</th>
                <th className="py-1.5 font-semibold">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {model.monthlyRows.map((row) => (
                <tr key={row[0]} className="border-b border-slate-200 align-top">
                  <td className="py-1.5 font-medium">{row[0]}</td>
                  <td className="py-1.5 pr-3">{row[1]}</td>
                  <td className="py-1.5">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <hr className="my-5 border-slate-200" />

          {/* Section 4 */}
          <h2 className="text-base font-bold text-slate-900">4. {OFFICIAL_SECTIONS[3].title}</h2>
          <table className="mt-2 w-full border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="py-1.5 text-left font-semibold">Skills</th>
                {SKILL_CATEGORIES.map((c) => (
                  <th key={c} className="py-1.5 text-center font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {model.skillRows.map((row) => (
                <tr key={row.skillName} className="border-b border-slate-200">
                  <td className="py-1.5">{row.skillName}</td>
                  {SKILL_CATEGORIES.map((cat) => (
                    <td key={cat} className="py-1.5 text-center">
                      <span className="inline-flex h-4 w-4 items-center justify-center border border-slate-700 text-[11px]">
                        {row.selected === cat ? '✓' : ''}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <hr className="my-5 border-slate-200" />

          {/* Section 5 */}
          <h2 className="text-base font-bold text-slate-900">5. {OFFICIAL_SECTIONS[4].title}</h2>
          <table className="mt-2 w-full border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="py-1.5 text-left font-semibold">Parameters</th>
                <th className="py-1.5 text-right font-semibold">Rating</th>
              </tr>
            </thead>
            <tbody>
              {model.behaviourRows.map((row) => (
                <tr key={row[0]} className="border-b border-slate-200">
                  <td className="py-1.5">{row[0]}</td>
                  <td className="py-1.5 text-right tabular-nums">{row[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <hr className="my-5 border-slate-200" />

          {/* Section 6 */}
          <h2 className="text-base font-bold text-slate-900">6. {OFFICIAL_SECTIONS[5].title}</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-6 text-[13px]">
            {model.strengths.map((s, idx) => (
              <li key={idx} className="min-h-5 whitespace-pre-line border-b border-slate-100 pb-1">
                {s}
              </li>
            ))}
          </ul>

          {/* Section 7 */}
          <h2 className="mt-5 text-base font-bold text-slate-900">7. {OFFICIAL_SECTIONS[6].title}</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-6 text-[13px]">
            {model.improvementAreas.map((s, idx) => (
              <li key={idx} className="min-h-5 whitespace-pre-line border-b border-slate-100 pb-1">
                {s}
              </li>
            ))}
          </ul>

          {/* Section 8 */}
          <h2 className="mt-5 text-base font-bold text-slate-900">8. {OFFICIAL_SECTIONS[7].title}</h2>
          <div className="mt-2 space-y-1.5 text-[13px]">
            {model.monthlyRemarks.length > 0 ? (
              model.monthlyRemarks.map((r) => (
                <p key={r.monthName}>
                  <span className="font-medium">{r.monthName}:</span> {r.remark}
                </p>
              ))
            ) : (
              <div className="h-10 border-b border-slate-200" />
            )}
          </div>

          {/* Section 9 */}
          <h2 className="mt-5 text-base font-bold text-slate-900">9. {OFFICIAL_SECTIONS[8].title}</h2>
          <p className="mt-2 min-h-8 border-b border-slate-200 pb-1 text-[13px]">
            {model.parentFeedbackText}
          </p>

          {/* Section 10 */}
          <h2 className="mt-5 text-base font-bold text-slate-900">10. {OFFICIAL_SECTIONS[9].title}</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-6 text-[13px]">
            <li>
              Beginning of Session: {model.overallProgress.beginningOfSession || '______________________'}
            </li>
            <li>
              Mid-Session Progress: {model.overallProgress.midSessionProgress || '______________________'}
            </li>
            <li>
              End of Session Progress: {model.overallProgress.endOfSessionProgress || '______________________'}
            </li>
          </ul>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:items-end text-[13px] font-semibold">
            <div className="flex items-end gap-2">
              <span>Teacher’s Signature:</span>
              <span className="inline-flex h-10 w-36 items-end justify-center border-b border-slate-800 pb-0.5">
                {!model.isBlankTemplate && (
                  <img
                    src={teacherSignature}
                    alt="Sulochana Tripathi signature"
                    className="h-9 w-auto object-contain"
                  />
                )}
              </span>
            </div>
            <div className="flex items-end gap-2 sm:justify-end">
              <span>Parent’s Signature:</span>
              <span className="inline-block h-10 w-36 border-b border-slate-800" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
