import { useTranslation } from 'react-i18next'
import { formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { ClaimEvent } from '@/data/types'

const ICON: Record<string, { icon: string; color: string }> = {
  registrado: { icon: 'file-text', color: 'text-brand-500 bg-brand-50 dark:bg-brand-500/15' },
  aberto: { icon: 'folder', color: 'text-brand-500 bg-brand-50 dark:bg-brand-500/15' },
  analise: { icon: 'clock', color: 'text-warning-600 bg-warning-50 dark:bg-warning-500/15' },
  aprovado: { icon: 'thumbs-up', color: 'text-success-600 bg-success-50 dark:bg-success-500/15' },
  negado: { icon: 'x-circle', color: 'text-error-500 bg-error-50 dark:bg-error-500/15' },
  pago: { icon: 'check-circle', color: 'text-success-600 bg-success-50 dark:bg-success-500/15' },
}

export default function ClaimTimeline({ events }: { events: ClaimEvent[] }) {
  const { t, i18n } = useTranslation()
  return (
    <ol className="relative space-y-5 border-l border-themed pl-6">
      {events.map((ev, i) => {
        const cfg = ICON[ev.status] ?? ICON.aberto
        const last = i === events.length - 1
        return (
          <li key={`${ev.status}-${i}`} className="relative">
            <span
              className={`absolute -left-[34px] flex h-6 w-6 items-center justify-center rounded-full ${cfg.color}`}
            >
              <IconBase name={cfg.icon} size={13} strokeWidth={2.2} />
            </span>
            <p className={`text-sm font-medium ${last ? 'text-heading' : 'text-body'}`}>
              {t(`claims.timeline.${ev.status}`)}
            </p>
            <p className="mt-0.5 text-xs text-muted">{formatDate(ev.date, i18n.language)}</p>
          </li>
        )
      })}
    </ol>
  )
}
