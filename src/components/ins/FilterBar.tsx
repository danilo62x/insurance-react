import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { PRODUCT_TYPES } from '@/data/products'

interface Props {
  query: string
  product: string
  status: string
  /** status option values (policy or claim statuses) */
  statuses: string[]
  /** i18n namespace for status labels, e.g. 'policies' or 'claims' */
  statusNs: 'policies' | 'claims'
  onChange: (patch: { query?: string; product?: string; status?: string }) => void
  onReset: () => void
}

const selectClass = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

export default function FilterBar({ query, product, status, statuses, statusNs, onChange, onReset }: Props) {
  const { t } = useTranslation()
  const hasFilters = query !== '' || product !== '' || status !== ''

  return (
    <div className="surface-card rounded-2xl border p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder={t('filters.searchPlaceholder')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select className={selectClass} value={product} onChange={(e) => onChange({ product: e.target.value })}>
            <option value="">{t('filters.allProducts')}</option>
            {PRODUCT_TYPES.map((p) => (
              <option key={p} value={p}>
                {t(`products.names.${p}`)}
              </option>
            ))}
          </select>

          <select className={selectClass} value={status} onChange={(e) => onChange({ status: e.target.value })}>
            <option value="">{t('filters.allStatuses')}</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {t(`${statusNs}.statuses.${s}`)}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="x" size={15} /> {t('filters.clear')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
