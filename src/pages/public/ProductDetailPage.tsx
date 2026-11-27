import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { PRODUCTS, getProduct } from '@/data/products'
import { formatCurrency } from '@/lib/format'
import CoverageList from '@/components/ins/CoverageList'
import Breadcrumb from '@/components/ui/Breadcrumb'
import IconBase from '@/components/ui/IconBase'
import type { ProductType } from '@/data/types'

export default function ProductDetailPage() {
  const { t, i18n } = useTranslation()
  const { slug } = useParams()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const valid = PRODUCTS.some((p) => p.slug === slug)
  usePageTitle(valid ? t(`products.names.${slug as ProductType}`) : t('products.pageTitle'))
  if (!valid) return <Navigate to="/produtos" replace />

  const product = getProduct(slug as ProductType)

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('nav.home'), href: '/', icon: 'home' },
          { label: t('nav.products'), href: '/produtos' },
          { label: t(`products.names.${product.type}`) },
        ]}
      />

      {/* Header */}
      <div className="mt-6 flex flex-col gap-6 rounded-3xl border border-themed surface-card p-8 shadow-theme-sm sm:flex-row sm:items-center">
        <span
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-white shadow-theme-md"
          style={{ backgroundColor: product.color }}
        >
          <IconBase name={product.icon} size={30} />
        </span>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-heading">{t(`products.names.${product.type}`)}</h1>
          <p className="mt-2 text-muted">{t(`products.long.${product.type}`)}</p>
        </div>
        <div className="shrink-0 text-center sm:text-right">
          <p className="text-xs text-muted">{t('products.fromLabel')}</p>
          <p className="text-2xl font-bold text-brand-600 dark:text-brand-400">
            {formatCurrency(product.premiumFrom, i18n.language)}
            <span className="text-sm font-medium text-muted">{t('common.perMonth')}</span>
          </p>
          <Link
            to="/cotacao"
            className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <IconBase name="clipboard-check" size={16} /> {t('products.quoteCta')}
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Coverages */}
        <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <h2 className="text-lg font-semibold text-heading">{t('products.coveragesTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('products.coveragesSubtitle')}</p>
          <div className="mt-5">
            <CoverageList items={product.coverages} />
          </div>
        </div>

        {/* Benefits */}
        <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <h2 className="text-lg font-semibold text-heading">{t('products.benefitsTitle')}</h2>
          <ul className="mt-5 space-y-4">
            {Array.from({ length: product.benefits }).map((_, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name="check-circle" size={16} />
                </span>
                <div>
                  <p className="text-sm font-medium text-heading">{t(`products.benefits.${product.type}.${i}.title`)}</p>
                  <p className="text-xs text-muted">{t(`products.benefits.${product.type}.${i}.desc`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* FAQ */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-heading">{t('products.faqTitle')}</h2>
        <div className="mt-5 space-y-3">
          {Array.from({ length: product.faqCount }).map((_, i) => {
            const open = openFaq === i
            return (
              <div key={i} className="surface-card overflow-hidden rounded-xl border">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <span className="text-sm font-medium text-heading">{t(`products.faq.${product.type}.${i}.q`)}</span>
                  <IconBase name="chevron-down" size={18} className={`shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && <p className="border-t border-themed px-5 py-4 text-sm text-muted">{t(`products.faq.${product.type}.${i}.a`)}</p>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
