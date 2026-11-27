import { useTranslation } from 'react-i18next'
import { formatCurrency, formatDate } from '@/lib/format'
import { getProduct } from '@/data/products'
import IconBase from '@/components/ui/IconBase'
import type { Quote } from '@/data/types'

interface Props {
  quote: Quote
  onDragStart: (e: React.DragEvent, quoteId: number) => void
  onDragEnd: () => void
  onClick?: () => void
  dragging?: boolean
}

export default function QuoteCard({ quote, onDragStart, onDragEnd, onClick, dragging }: Props) {
  const { t, i18n } = useTranslation()
  const product = getProduct(quote.product)

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, quote.id)}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={`surface-card cursor-grab rounded-xl border p-3 shadow-theme-xs transition active:cursor-grabbing hover:shadow-theme-md ${
        dragging ? 'opacity-40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: product.color }}
          >
            <IconBase name={product.icon} size={15} />
          </span>
          <p className="text-sm font-semibold text-heading">{quote.leadName}</p>
        </div>
        <span className="text-[11px] font-medium text-muted">{quote.ref}</span>
      </div>

      <p className="mt-2 text-xs text-muted">{quote.summary}</p>

      <p className="mt-3 text-base font-bold text-brand-600 dark:text-brand-400">
        {formatCurrency(quote.estimatedPremium, i18n.language)}
        <span className="text-[11px] font-medium text-muted">{t('common.perYear')}</span>
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-themed pt-2.5 text-xs text-muted">
        <span>{t(`products.names.${quote.product}`)}</span>
        <span className="flex items-center gap-1">
          <IconBase name="clock" size={13} />
          {formatDate(quote.createdAt, i18n.language)}
        </span>
      </div>
    </div>
  )
}
