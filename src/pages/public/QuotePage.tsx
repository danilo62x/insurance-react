import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { PRODUCTS, getProduct } from '@/data/products'
import { useQuoteDraftStore } from '@/stores/quoteDraft'
import { useInsuranceStore } from '@/stores/insurance'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import type { ProductType } from '@/data/types'

const TIERS: Array<'basico' | 'intermediario' | 'completo'> = ['basico', 'intermediario', 'completo']

export default function QuotePage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('nav.quote'))
  const draft = useQuoteDraftStore((s) => s.draft)
  const update = useQuoteDraftStore((s) => s.update)
  const compute = useQuoteDraftStore((s) => s.compute)
  const createQuote = useInsuranceStore((s) => s.createQuote)
  const notify = useUiStore((s) => s.notifySuccess)
  const [submitted, setSubmitted] = useState(false)

  const product = getProduct(draft.product)

  function handleCompute() {
    compute()
    setSubmitted(true)
  }

  function handleSaveLead() {
    if (draft.estimate == null) return
    createQuote({
      product: draft.product,
      clientId: null,
      leadName: draft.name || t('quote.anonymousLead'),
      leadEmail: draft.email,
      estimatedPremium: draft.estimate,
      insuredAmount: draft.insuredAmount,
      summary: `${t(`products.names.${draft.product}`)} · ${t(`quote.tiers.${draft.tier}`)}`,
    })
    notify(t('quote.savedToast'))
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-heading">{t('quote.title')}</h1>
        <p className="mt-3 text-muted">{t('quote.subtitle')}</p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* Form */}
        <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
          {/* Product picker */}
          <label className="block text-sm font-medium text-heading">{t('quote.productLabel')}</label>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {PRODUCTS.map((p) => {
              const active = draft.product === p.type
              return (
                <button
                  key={p.type}
                  type="button"
                  onClick={() => {
                    update({ product: p.type as ProductType, estimate: null })
                    setSubmitted(false)
                  }}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-medium transition ${
                    active
                      ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                      : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg text-white" style={{ backgroundColor: p.color }}>
                    <IconBase name={p.icon} size={16} />
                  </span>
                  {t(`products.names.${p.type}`)}
                </button>
              )
            })}
          </div>

          {/* Fields */}
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-heading">{t('quote.ageLabel')}</label>
              <input
                type="number"
                min={18}
                max={90}
                value={draft.age}
                onChange={(e) => update({ age: Number(e.target.value), estimate: null })}
                className="focus-ring mt-2 h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-heading">{t(`quote.insuredLabel.${draft.product}`)}</label>
              <input
                type="number"
                min={0}
                step={1000}
                value={draft.insuredAmount}
                onChange={(e) => update({ insuredAmount: Number(e.target.value), estimate: null })}
                className="focus-ring mt-2 h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              />
            </div>
          </div>

          {/* Tier */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-heading">{t('quote.tierLabel')}</label>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {TIERS.map((tier) => {
                const active = draft.tier === tier
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      update({ tier, estimate: null })
                      setSubmitted(false)
                    }}
                    className={`rounded-xl border p-3 text-sm font-medium transition ${
                      active
                        ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                        : 'border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {t(`quote.tiers.${tier}`)}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Contact */}
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-heading">{t('quote.nameLabel')}</label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => update({ name: e.target.value })}
                placeholder={t('quote.namePlaceholder')}
                className="focus-ring mt-2 h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-heading">{t('quote.emailLabel')}</label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => update({ email: e.target.value })}
                placeholder="seu@email.com"
                className="focus-ring mt-2 h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleCompute}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <IconBase name="percent" size={18} /> {t('quote.computeCta')}
          </button>
        </div>

        {/* Result */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: product.color }}>
                <IconBase name={product.icon} size={22} />
              </span>
              <div>
                <p className="text-sm font-semibold text-heading">{t(`products.names.${draft.product}`)}</p>
                <p className="text-xs text-muted">{t(`quote.tiers.${draft.tier}`)}</p>
              </div>
            </div>

            {submitted && draft.estimate != null ? (
              <>
                <div className="mt-6 rounded-2xl bg-brand-50 p-5 text-center dark:bg-brand-500/10">
                  <p className="text-xs font-medium text-muted">{t('quote.estimateLabel')}</p>
                  <p className="mt-1 text-3xl font-bold text-brand-600 dark:text-brand-400">
                    {formatCurrency(draft.estimate / 12, i18n.language)}
                    <span className="text-sm font-medium text-muted">{t('common.perMonth')}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {t('quote.orYear', { value: formatCurrency(draft.estimate, i18n.language) })}
                  </p>
                </div>
                <p className="mt-4 text-xs text-muted">{t('quote.disclaimer')}</p>
                <button
                  type="button"
                  onClick={handleSaveLead}
                  className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  <IconBase name="send" size={16} /> {t('quote.saveCta')}
                </button>
                <Link
                  to="/contato"
                  className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <IconBase name="phone-call" size={16} /> {t('quote.talkCta')}
                </Link>
              </>
            ) : (
              <div className="mt-6 flex flex-col items-center py-8 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-muted dark:bg-gray-800">
                  <IconBase name="percent" size={26} />
                </span>
                <p className="mt-4 text-sm text-muted">{t('quote.emptyResult')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
