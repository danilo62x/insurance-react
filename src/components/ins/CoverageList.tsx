import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { CoverageItem } from '@/data/types'

interface Props {
  /** product coverages with limits, or a plain list of coverage keys */
  items: CoverageItem[] | string[]
}

function isItems(items: CoverageItem[] | string[]): items is CoverageItem[] {
  return items.length > 0 && typeof items[0] === 'object'
}

export default function CoverageList({ items }: Props) {
  const { t, i18n } = useTranslation()
  const normalized: CoverageItem[] = isItems(items)
    ? items
    : (items as string[]).map((key) => ({ key, limit: null }))

  return (
    <ul className="space-y-3">
      {normalized.map((c) => (
        <li key={c.key} className="flex items-start gap-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500">
            <IconBase name="check" size={13} strokeWidth={2.5} />
          </span>
          <div className="flex flex-1 items-baseline justify-between gap-3">
            <span className="text-sm text-body">{t(`products.coverages.${c.key}`)}</span>
            {c.limit != null ? (
              <span className="shrink-0 text-sm font-medium text-heading tabular-nums">
                {t('products.upTo')} {formatCurrency(c.limit, i18n.language)}
              </span>
            ) : (
              <span className="shrink-0 text-xs font-medium text-success-600 dark:text-success-500">
                {t('products.included')}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
