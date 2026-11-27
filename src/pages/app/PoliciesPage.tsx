import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { useUiStore } from '@/stores/ui'
import { filterPolicies, EMPTY_POLICY_FILTERS, clientName, claimsForPolicy, type PolicyFilters } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import FilterBar from '@/components/ins/FilterBar'
import ProductIcon from '@/components/ins/ProductIcon'
import { PolicyStatusPill, ClaimStatusPill } from '@/components/ins/StatusPill'
import CoverageList from '@/components/ins/CoverageList'
import DataTable from '@/components/ui/DataTable'
import Drawer from '@/components/ui/Drawer'
import IconBase from '@/components/ui/IconBase'
import type { Policy, PolicyStatus } from '@/data/types'

const POLICY_STATUSES: PolicyStatus[] = ['ativa', 'pendente', 'vencida', 'cancelada']

export default function PoliciesPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('policies.title'))
  const lang = i18n.language

  const policies = useInsuranceStore((s) => s.policies)
  const clients = useInsuranceStore((s) => s.clients)
  const claims = useInsuranceStore((s) => s.claims)
  const setPolicyStatus = useInsuranceStore((s) => s.setPolicyStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  const [filters, setFilters] = useState<PolicyFilters>(EMPTY_POLICY_FILTERS)
  const [selected, setSelected] = useState<Policy | null>(null)

  const filtered = useMemo(() => filterPolicies(policies, clients, filters), [policies, clients, filters])

  const columns = useMemo<ColumnDef<Policy, any>[]>(
    () => [
      {
        accessorKey: 'number',
        header: t('policies.columns.number'),
        cell: (c) => <span className="font-medium text-heading">{c.getValue() as string}</span>,
      },
      {
        accessorKey: 'clientId',
        header: t('policies.columns.client'),
        cell: (c) => clientName(clients, c.getValue() as number),
      },
      {
        accessorKey: 'product',
        header: t('policies.columns.product'),
        cell: (c) => (
          <span className="flex items-center gap-2">
            <ProductIcon product={c.getValue() as Policy['product']} box={26} size={14} />
            {t(`products.names.${c.getValue() as string}`)}
          </span>
        ),
      },
      {
        accessorKey: 'premium',
        header: t('policies.columns.premium'),
        cell: (c) => <span className="tabular-nums">{formatCurrency(c.getValue() as number, lang)}</span>,
      },
      {
        accessorKey: 'endDate',
        header: t('policies.columns.validity'),
        cell: (c) => <span className="text-muted">{formatDate(c.getValue() as string, lang)}</span>,
      },
      {
        accessorKey: 'status',
        header: t('policies.columns.status'),
        cell: (c) => <PolicyStatusPill status={c.getValue() as PolicyStatus} />,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: (c) => (
          <button
            type="button"
            onClick={() => setSelected(c.row.original)}
            className="rounded-lg p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
            aria-label={t('common.details')}
          >
            <IconBase name="chevron-right" size={18} />
          </button>
        ),
      },
    ],
    [clients, lang, t]
  )

  const policyClaims = selected ? claimsForPolicy(claims, selected.id) : []

  return (
    <>
      <PageHeader title={t('policies.title')} subtitle={t('policies.subtitle')} />

      <div className="space-y-5">
        <FilterBar
          query={filters.query}
          product={filters.product}
          status={filters.status}
          statuses={POLICY_STATUSES}
          statusNs="policies"
          onChange={(patch) => setFilters((f) => ({ ...f, ...patch }) as PolicyFilters)}
          onReset={() => setFilters(EMPTY_POLICY_FILTERS)}
        />

        <DataTable columns={columns} data={filtered} pageSize={8} searchable={false} />
      </div>

      <Drawer open={selected !== null} onClose={() => setSelected(null)} title={selected?.number} width="max-w-lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <ProductIcon product={selected.product} box={44} size={22} />
              <div>
                <p className="text-base font-semibold text-heading">{t(`products.names.${selected.product}`)}</p>
                <p className="text-sm text-muted">{clientName(clients, selected.clientId)}</p>
              </div>
              <span className="ml-auto"><PolicyStatusPill status={selected.status} /></span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Info label={t('policies.columns.premium')} value={formatCurrency(selected.premium, lang)} />
              <Info label={t('policies.detail.insured')} value={formatCurrency(selected.insuredAmount, lang)} />
              <Info label={t('policies.detail.start')} value={formatDate(selected.startDate, lang)} />
              <Info label={t('policies.detail.end')} value={formatDate(selected.endDate, lang)} />
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-heading">{t('products.coveragesTitle')}</h4>
              <CoverageList items={selected.coverages} />
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-heading">{t('policies.detail.installments')}</h4>
              <ul className="divide-y divide-themed rounded-xl border border-themed">
                {selected.installments.slice(0, 6).map((inst) => (
                  <li key={inst.number} className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <span className="text-muted">{t('policies.detail.installment', { n: inst.number })}</span>
                    <span className="text-body">{formatDate(inst.dueDate, lang)}</span>
                    <span className="tabular-nums text-heading">{formatCurrency(inst.amount, lang)}</span>
                    <span className={inst.paid ? 'text-success-600 dark:text-success-500' : 'text-warning-600 dark:text-warning-500'}>
                      {inst.paid ? t('finance.statuses.pago') : t('finance.statuses.pendente')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {policyClaims.length > 0 && (
              <div>
                <h4 className="mb-3 text-sm font-semibold text-heading">{t('policies.detail.claims')}</h4>
                <ul className="space-y-2">
                  {policyClaims.map((cl) => (
                    <li key={cl.id} className="flex items-center justify-between rounded-lg border border-themed px-4 py-2.5 text-sm">
                      <span className="font-medium text-heading">{cl.number}</span>
                      <span className="text-muted">{t(`claims.types.${cl.type}`)}</span>
                      <ClaimStatusPill status={cl.status} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-2 border-t border-themed pt-4">
              {selected.status !== 'ativa' && (
                <button
                  type="button"
                  onClick={() => {
                    setPolicyStatus(selected.id, 'ativa')
                    setSelected({ ...selected, status: 'ativa' })
                    notify(t('policies.activatedToast'))
                  }}
                  className="flex h-10 items-center gap-2 rounded-lg bg-success-500 px-4 text-sm font-medium text-white transition hover:bg-success-600"
                >
                  <IconBase name="check" size={16} /> {t('policies.activate')}
                </button>
              )}
              {selected.status !== 'cancelada' && (
                <button
                  type="button"
                  onClick={() => {
                    setPolicyStatus(selected.id, 'cancelada')
                    setSelected({ ...selected, status: 'cancelada' })
                    notify(t('policies.cancelledToast'))
                  }}
                  className="flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
                >
                  <IconBase name="x" size={16} /> {t('policies.cancel')}
                </button>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-themed p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-heading">{value}</p>
    </div>
  )
}
