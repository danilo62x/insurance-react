import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { PRODUCTS } from '@/data/products'
import ProductCard from '@/components/ins/ProductCard'
import IconBase from '@/components/ui/IconBase'

const WHY = [
  { icon: 'shield-check', key: 'coverage' },
  { icon: 'zap', key: 'fast' },
  { icon: 'phone-call', key: 'support' },
  { icon: 'percent', key: 'price' },
]

const STATS = [
  { value: '+250 mil', key: 'clients' },
  { value: 'R$ 4,2 bi', key: 'insured' },
  { value: '98%', key: 'claims' },
  { value: '4.8/5', key: 'rating' },
]

const TESTIMONIALS = [
  { name: 'Mariana A.', city: 'São Paulo · SP', key: 't1' },
  { name: 'Rafael T.', city: 'Campinas · SP', key: 't2' },
  { name: 'Juliana C.', city: 'Rio de Janeiro · RJ', key: 't3' },
]

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-40 right-0 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10" />
          <div className="absolute top-40 -left-40 h-96 w-96 rounded-full bg-warning-100/50 blur-3xl dark:bg-brand-700/10" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <IconBase name="shield-check" size={14} /> {t('home.badge')}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-heading sm:text-5xl">{t('home.heroTitle')}</h1>
            <p className="mt-5 max-w-lg text-lg text-muted">{t('home.heroSubtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/cotacao"
                className="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600"
              >
                <IconBase name="clipboard-check" size={18} /> {t('home.ctaQuote')}
              </Link>
              <Link
                to="/produtos"
                className="flex h-12 items-center gap-2 rounded-xl border border-themed px-6 text-sm font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t('home.ctaProducts')}
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-muted">
              <span className="flex items-center gap-2"><IconBase name="check-circle" size={16} className="text-success-500" /> {t('home.trust1')}</span>
              <span className="flex items-center gap-2"><IconBase name="check-circle" size={16} className="text-success-500" /> {t('home.trust2')}</span>
            </div>
          </div>

          <div className="relative">
            <div className="surface-card rounded-3xl border p-6 shadow-theme-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white">
                    <IconBase name="umbrella" size={22} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-heading">{t('home.cardTitle')}</p>
                    <p className="text-xs text-muted">{t('home.cardSubtitle')}</p>
                  </div>
                </div>
                <span className="rounded-full bg-success-50 px-2.5 py-1 text-xs font-medium text-success-600 dark:bg-success-500/15 dark:text-success-500">
                  {t('home.cardActive')}
                </span>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {PRODUCTS.slice(0, 4).map((p) => (
                  <div key={p.type} className="rounded-xl border border-themed p-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg text-white" style={{ backgroundColor: p.color }}>
                      <IconBase name={p.icon} size={16} />
                    </span>
                    <p className="mt-2 text-sm font-medium text-heading">{t(`products.names.${p.type}`)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-heading">{t('home.productsTitle')}</h2>
          <p className="mt-3 text-muted">{t('home.productsSubtitle')}</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.type} product={p} />
          ))}
        </div>
      </section>

      {/* Why */}
      <section className="border-y border-themed surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-heading">{t('home.whyTitle')}</h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w) => (
              <div key={w.key} className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={w.icon} size={26} />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-heading">{t(`home.why.${w.key}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`home.why.${w.key}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-3xl bg-brand-500 p-10 text-white sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.key} className="text-center">
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="mt-1 text-sm text-brand-100">{t(`home.stats.${s.key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-heading">{t('home.testimonialsTitle')}</h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((tm) => (
            <div key={tm.key} className="surface-card rounded-2xl border p-6 shadow-theme-sm">
              <div className="flex gap-1 text-warning-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <IconBase key={i} name="star" size={16} className="fill-current" />
                ))}
              </div>
              <p className="mt-4 text-sm text-body">"{t(`home.testimonials.${tm.key}`)}"</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">
                  {tm.name[0]}
                </span>
                <div>
                  <p className="text-sm font-semibold text-heading">{tm.name}</p>
                  <p className="text-xs text-muted">{tm.city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 rounded-3xl border border-themed surface-card p-12 text-center shadow-theme-sm">
          <h2 className="text-3xl font-bold text-heading">{t('home.ctaTitle')}</h2>
          <p className="max-w-xl text-muted">{t('home.ctaSubtitle')}</p>
          <Link
            to="/cotacao"
            className="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-8 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600"
          >
            <IconBase name="clipboard-check" size={18} /> {t('home.ctaQuote')}
          </Link>
        </div>
      </section>
    </>
  )
}
