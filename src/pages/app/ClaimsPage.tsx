import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { useUiStore } from '@/stores/ui'
import { filterClaims, EMPTY_CLAIM_FILTERS, clientName, policyNumber, type ClaimFilters } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import FilterBar from '@/components/ins/FilterBar'
import ProductIcon from '@/components/ins/ProductIcon'
import { ClaimStatusPill } from '@/components/ins/StatusPill'
import ClaimTimeline from '@/components/ins/ClaimTimeline'
import DataTable from '@/components/ui/DataTable'
import Drawer from '@/components/ui/Drawer'
import IconBase from '@/components/ui/IconBase'
import type { Claim, ClaimStatus } from '@/data/types'

const CLAIM_STATUSES: ClaimStatus[] = ['aberto', 'analise', 'aprovado', 'negado', 'pago']

/** Allowed forward transitions for the action buttons. */
const NEXT: Record<ClaimStatus, ClaimStatus[]> = {
  aberto: ['analise'],
  analise: ['aprovado', 'negado'],
  aprovado: ['pago'],
  negado: [],
  pago: [],
}

export default function ClaimsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('claims.title'))
  const lang = i18n.language

  const claims = useInsuranceStore((s) => s.claims)
  const clients = useInsuranceStore((s) => s.clients)
  const policies = useInsuranceStore((s) => s.policies)
  const setClaimStatus = useInsuranceStore((s) => s.setClaimStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  const [filters, setFilters] = useState<ClaimFilters>(EMPTY_CLAIM_FILTERS)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const filtered = useMemo(() => filterClaims(claims, clients, filters), [claims, clients, filters])
  const selected = claims.find((c) => c.id === selectedId) ?? null

  const columns = useMemo<ColumnDef<Claim, any>[]>(
    () => [
      {
        accessorKey: 'number',
        header: t('claims.columns.number'),
        cell: (c) => <span className="font-medium text-heading">{c.getValue() as string}</span>,
      },
      {
        accessorKey: 'clientId',
        header: t('claims.columns.client'),
        cell: (c) => clientName(clients, c.getValue() as number),
      },
      {
        accessorKey: 'product',
        header: t('claims.columns.product'),
        cell: (c) => (
          <span className="flex items-center gap-2">
            <ProductIcon product={c.getValue() as Claim['product']} box={26} size={14} />
            {t(`products.names.${c.getValue() as string}`)}
          </span>
        ),
      },
      {
        accessorKey: 'type',
        header: t('claims.columns.type'),
        cell: (c) => t(`claims.types.${c.getValue() as string}`),
      },
      {
        accessorKey: 'amount',
        header: t('claims.columns.amount'),
        cell: (c) => <span className="tabular-nums">{formatCurrency(c.getValue() as number, lang)}</span>,
      },
      {
        accessorKey: 'date',
        header: t('claims.columns.date'),
        cell: (c) => <span className="text-muted">{formatDate(c.getValue() as string, lang)}</span>,
      },
      {
        accessorKey: 'status',
        header: t('claims.columns.status'),
        cell: (c) => <ClaimStatusPill status={c.getValue() as ClaimStatus} />,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: (c) => (
          <button
            type="button"
            onClick={() => setSelectedId(c.row.original.id)}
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

  return (
    <>
      <PageHeader title={t('claims.title')} subtitle={t('claims.subtitle')} />

      <div className="space-y-5">
        <FilterBar
          query={filters.query}
          product={filters.product}
          status={filters.status}
          statuses={CLAIM_STATUSES}
          statusNs="claims"
          onChange={(patch) => setFilters((f) => ({ ...f, ...patch }) as ClaimFilters)}
          onReset={() => setFilters(EMPTY_CLAIM_FILTERS)}
        />

        <DataTable columns={columns} data={filtered} pageSize={8} searchable={false} />
      </div>

      <Drawer open={selected !== null} onClose={() => setSelectedId(null)} title={selected?.number} width="max-w-lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <ProductIcon product={selected.product} box={44} size={22} />
              <div>
                <p className="text-base font-semibold text-heading">{t(`claims.types.${selected.type}`)}</p>
                <p className="text-sm text-muted">{clientName(clients, selected.clientId)}</p>
              </div>
              <span className="ml-auto"><ClaimStatusPill status={selected.status} /></span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Info label={t('claims.columns.amount')} value={formatCurrency(selected.amount, lang)} />
              <Info label={t('claims.columns.date')} value={formatDate(selected.date, lang)} />
              <Info label={t('claims.detail.policy')} value={policyNumber(policies, selected.policyId)} />
              <Info label={t('claims.detail.product')} value={t(`products.names.${selected.product}`)} />
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-heading">{t('claims.detail.documents')}</h4>
              <ul className="space-y-2">
                {selected.documents.map((doc) => (
                  <li key={doc} className="flex items-center gap-2 rounded-lg border border-themed px-3 py-2 text-sm text-body">
                    <IconBase name="file-text" size={16} className="text-muted" />
                    <span className="flex-1 truncate">{doc}</span>
                    <IconBase name="download" size={15} className="text-muted" />
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-semibold text-heading">{t('claims.detail.timeline')}</h4>
              <ClaimTimeline events={selected.timeline} />
            </div>

            {NEXT[selected.status].length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-themed pt-4">
                {NEXT[selected.status].map((next) => (
                  <button
                    key={next}
                    type="button"
                    onClick={() => {
                      setClaimStatus(selected.id, next)
                      notify(t('claims.statusUpdated', { status: t(`claims.statuses.${next}`) }))
                    }}
                    className={`flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition ${
                      next === 'negado' ? 'bg-error-500 hover:bg-error-600' : 'bg-brand-500 hover:bg-brand-600'
                    }`}
                  >
                    <IconBase name={next === 'negado' ? 'x' : 'arrow-right'} size={16} />
                    {t(`claims.actions.${next}`)}
                  </button>
                ))}
              </div>
            )}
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
