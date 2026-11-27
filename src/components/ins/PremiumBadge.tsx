import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/format'

interface Props {
  /** annual premium, BRL */
  value: number
  /** show as monthly (value / 12) */
  monthly?: boolean
  size?: 'sm' | 'md' | 'lg'
}

/** Highlighted premium amount with a per-period suffix. */
export default function PremiumBadge({ value, monthly = false, size = 'md' }: Props) {
  const { t, i18n } = useTranslation()
  const amount = monthly ? value / 12 : value
  const text = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-base'
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className={`font-bold tabular-nums text-brand-600 dark:text-brand-400 ${text}`}>
        {formatCurrency(amount, i18n.language)}
      </span>
      <span className="text-xs font-medium text-muted">
        {monthly ? t('common.perMonth') : t('common.perYear')}
      </span>
    </span>
  )
}
