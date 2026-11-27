import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { PRODUCTS } from '@/data/products'
import ProductCard from '@/components/ins/ProductCard'
import IconBase from '@/components/ui/IconBase'

export default function ProductsPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.products'))

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-heading">{t('products.pageTitle')}</h1>
        <p className="mt-4 text-lg text-muted">{t('products.pageSubtitle')}</p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PRODUCTS.map((p) => (
          <ProductCard key={p.type} product={p} cta />
        ))}
      </div>

      <div className="mt-16 flex flex-col items-center gap-6 rounded-3xl bg-brand-500 p-12 text-center text-white">
        <h2 className="text-2xl font-bold">{t('products.ctaTitle')}</h2>
        <p className="max-w-lg text-brand-100">{t('products.ctaSubtitle')}</p>
        <Link
          to="/cotacao"
          className="flex h-12 items-center gap-2 rounded-xl bg-white px-8 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
        >
          <IconBase name="clipboard-check" size={18} /> {t('home.ctaQuote')}
        </Link>
      </div>
    </div>
  )
}
