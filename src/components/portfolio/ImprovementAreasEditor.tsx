export function ImprovementAreasEditor({
  values,
  onChange,
}: {
  values: [string, string, string]
  onChange: (next: [string, string, string]) => void
}) {
  const updateAt = (index: 0 | 1 | 2, val: string) => {
    const copy: [string, string, string] = [...values]
    copy[index] = val
    onChange(copy)
  }

  return (
    <div className="space-y-3">
      {([0, 1, 2] as const).map((idx) => (
        <div key={idx}>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Improvement Area {idx + 1}
          </label>
          <textarea
            rows={2}
            value={values[idx]}
            onChange={(e) => updateAt(idx, e.target.value)}
            className="w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      ))}
    </div>
  )
}
