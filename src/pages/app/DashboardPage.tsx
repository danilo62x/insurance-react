import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { metrics, premiumByProduct, upcomingRenewals, recentPolicies, clientName } from '@/data/query'
import { getProduct } from '@/data/products'
import { formatCurrency, formatCurrencyShort, formatPercent, formatDate, formatMonth, daysUntil, lossRatioColor } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/ins/KpiCard'
import ProductIcon from '@/components/ins/ProductIcon'
import { PolicyStatusPill } from '@/components/ins/StatusPill'
import ApexChart from '@/components/ui/ApexChart'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language

  const policies = useInsuranceStore((s) => s.policies)
  const claims = useInsuranceStore((s) => s.claims)
  const clients = useInsuranceStore((s) => s.clients)
  const series = useInsuranceStore((s) => s.premiumSeries)

  const m = useMemo(() => metrics(policies, claims), [policies, claims])
  const byProduct = useMemo(() => premiumByProduct(policies), [policies])
  const renewals = useMemo(() => upcomingRenewals(policies), [policies])
  const recent = useMemo(() => recentPolicies(policies), [policies])

  // Premium vs claims area chart
  const areaSeries = [
    { name: t('dashboard.premiumWritten'), data: series.map((p) => Math.round(p.premium)) },
    { name: t('dashboard.claimsPaid'), data: series.map((p) => Math.round(p.claims)) },
  ]
  const areaOptions: ApexOptions = {
    chart: { type: 'area', stacked: false },
    colors: ['#465fff', '#f04438'],
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    xaxis: {
      categories: series.map((p) => formatMonth(p.date, lang)),
      labels: { rotate: 0, hideOverlappingLabels: true },
    },
    yaxis: { labels: { formatter: (v: number) => formatCurrencyShort(v, lang) } },
  }

  // By-product donut
  const donutOptions: ApexOptions = {
    labels: byProduct.map((s) => t(`products.names.${s.product}`)),
    colors: byProduct.map((s) => getProduct(s.product).color),
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '68%' } } },
    dataLabels: { enabled: false },
  }
  const donutSeries = byProduct.map((s) => Math.round(s.premium))

  // Loss ratio radial
  const radialOptions: ApexOptions = {
    chart: { type: 'radialBar' },
    colors: [m.lossRatio < 60 ? '#12b76a' : m.lossRatio < 80 ? '#f79009' : '#f04438'],
    plotOptions: {
      radialBar: {
        hollow: { size: '62%' },
        dataLabels: {
          name: { offsetY: 22, color: '#98a2b3', fontSize: '13px' },
          value: { offsetY: -18, fontSize: '28px', fontWeight: 700, formatter: (v: number) => `${v}%` },
        },
      },
    },
    labels: [t('dashboard.lossRatio')],
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.kpi.activePolicies')} value={String(m.activePolicies)} icon="shield-check" accent="brand" trend="up" trendValue="6.2%" />
        <KpiCard title={t('dashboard.kpi.premium')} value={formatCurrency(m.totalPremium, lang)} icon="dollar" accent="success" trend="up" trendValue="4.1%" />
        <KpiCard title={t('dashboard.kpi.openClaims')} value={String(m.openClaims)} icon="file-text" accent="warning" hint={t('dashboard.kpi.openClaimsHint')} />
        <KpiCard title={t('dashboard.kpi.renewals')} value={String(m.upcomingRenewals)} icon="calendar" accent="info" hint={t('dashboard.kpi.renewalsHint')} />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.premiumChartTitle')}</h3>
          </div>
          <ApexChart type="area" series={areaSeries} options={areaOptions} height={320} />
        </div>
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 className="mb-2 text-base font-semibold text-heading">{t('dashboard.byProductTitle')}</h3>
          <ApexChart type="donut" series={donutSeries} options={donutOptions} height={320} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Loss ratio */}
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.lossRatioTitle')}</h3>
          <ApexChart type="radialBar" series={[m.lossRatio]} options={radialOptions} height={260} />
          <p className={`text-center text-sm font-medium ${lossRatioColor(m.lossRatio)}`}>
            {m.lossRatio < 60 ? t('dashboard.lossHealthy') : m.lossRatio < 80 ? t('dashboard.lossWatch') : t('dashboard.lossHigh')}
          </p>
        </div>

        {/* Upcoming renewals */}
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.renewalsTitle')}</h3>
            <Link to="/app/apolices" className="text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
              {t('common.viewAll')}
            </Link>
          </div>
          <ul className="space-y-3">
            {renewals.slice(0, 5).map((p) => (
              <li key={p.id} className="flex items-center gap-3">
                <ProductIcon product={p.product} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-heading">{clientName(clients, p.clientId)}</p>
                  <p className="text-xs text-muted">{p.number}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-warning-600 dark:text-warning-500">
                  {t('dashboard.inDays', { count: daysUntil(p.endDate) })}
                </span>
              </li>
            ))}
            {renewals.length === 0 && <li className="py-6 text-center text-sm text-muted">{t('dashboard.noRenewals')}</li>}
          </ul>
        </div>

        {/* By-product breakdown */}
        <div className="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 className="mb-4 text-base font-semibold text-heading">{t('dashboard.portfolioTitle')}</h3>
          <ul className="space-y-3">
            {byProduct.map((s) => (
              <li key={s.product} className="flex items-center gap-3">
                <ProductIcon product={s.product} />
                <div className="flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-heading">{t(`products.names.${s.product}`)}</span>
                    <span className="text-muted">{s.count}</span>
                  </div>
                  <p className="text-xs text-muted">{formatCurrency(s.premium, lang)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent policies */}
      <div className="mt-6 surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
        <div className="flex items-center justify-between border-b border-themed px-5 py-4">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.recentTitle')}</h3>
          <Link to="/app/apolices" className="text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
            {t('common.viewAll')}
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-themed text-muted">
                <th className="px-5 py-3 font-medium">{t('policies.columns.number')}</th>
                <th className="px-5 py-3 font-medium">{t('policies.columns.client')}</th>
                <th className="px-5 py-3 font-medium">{t('policies.columns.product')}</th>
                <th className="px-5 py-3 font-medium">{t('policies.columns.premium')}</th>
                <th className="px-5 py-3 font-medium">{t('policies.columns.status')}</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((p) => (
                <tr key={p.id} className="border-b border-themed last:border-0">
                  <td className="px-5 py-3 font-medium text-heading">{p.number}</td>
                  <td className="px-5 py-3 text-body">{clientName(clients, p.clientId)}</td>
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-2 text-body">
                      <ProductIcon product={p.product} box={26} size={14} />
                      {t(`products.names.${p.product}`)}
                    </span>
                  </td>
                  <td className="px-5 py-3 tabular-nums text-body">{formatCurrency(p.premium, lang)}</td>
                  <td className="px-5 py-3"><PolicyStatusPill status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="sr-only">{formatPercent(m.lossRatio, lang)}</p>
    </>
  )
}
