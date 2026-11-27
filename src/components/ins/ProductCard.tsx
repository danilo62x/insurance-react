import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { Product } from '@/data/types'

interface Props {
  product: Product
  /** compact variant for grids vs. detailed CTA card */
  cta?: boolean
}

export default function ProductCard({ product, cta = false }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <Link
      to={`/produtos/${product.slug}`}
      className="group surface-card flex flex-col rounded-2xl border p-6 shadow-theme-sm transition hover:-translate-y-1 hover:shadow-theme-lg"
    >
      <span
        className="flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-theme-sm"
        style={{ backgroundColor: product.color }}
      >
        <IconBase name={product.icon} size={24} />
      </span>
      <h3 className="mt-5 text-lg font-semibold text-heading">{t(`products.names.${product.type}`)}</h3>
      <p className="mt-1.5 flex-1 text-sm text-muted">{t(`products.short.${product.type}`)}</p>

      <div className="mt-5 flex items-end justify-between border-t border-themed pt-4">
        <div>
          <p className="text-xs text-muted">{t('products.fromLabel')}</p>
          <p className="text-lg font-bold text-heading">
            {formatCurrency(product.premiumFrom, i18n.language)}
            <span className="text-xs font-medium text-muted">{t('common.perMonth')}</span>
          </p>
        </div>
        <span className="flex items-center gap-1 text-sm font-medium text-brand-600 transition group-hover:gap-2 dark:text-brand-400">
          {cta ? t('products.viewDetails') : t('common.seeMore')}
          <IconBase name="arrow-right" size={16} />
        </span>
      </div>
    </Link>
  )
}
