import { Download } from 'lucide-react'
import { GlassButton } from '@/components/ui/GlassButton'

export function PDFExportButton({
  label = 'Download PDF',
  onClick,
  variant = 'secondary',
  size = 'sm',
}: {
  label?: string
  onClick: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}) {
  return (
    <GlassButton variant={variant} size={size} onClick={onClick}>
      <Download size={14} strokeWidth={1.5} />
      {label}
    </GlassButton>
  )
}
