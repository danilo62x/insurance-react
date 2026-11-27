import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { policiesForClient, claimsForClient } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import ProductIcon from '@/components/ins/ProductIcon'
import { PolicyStatusPill, ClaimStatusPill } from '@/components/ins/StatusPill'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import DataTable from '@/components/ui/DataTable'
import Drawer from '@/components/ui/Drawer'
import IconBase from '@/components/ui/IconBase'
import type { Client } from '@/data/types'

export default function ClientsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('clients.title'))
  const lang = i18n.language

  const clients = useInsuranceStore((s) => s.clients)
  const policies = useInsuranceStore((s) => s.policies)
  const claims = useInsuranceStore((s) => s.claims)
  const [selected, setSelected] = useState<Client | null>(null)

  const columns = useMemo<ColumnDef<Client, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('clients.columns.name'),
        cell: (c) => (
          <span className="flex items-center gap-3">
            <Avatar src={c.row.original.avatar} name={c.row.original.name} size="sm" />
            <span className="font-medium text-heading">{c.getValue() as string}</span>
          </span>
        ),
      },
      {
        accessorKey: 'kind',
        header: t('clients.columns.kind'),
        cell: (c) => (
          <Badge color={c.getValue() === 'pj' ? 'brand' : 'gray'}>
            {t(`clients.kinds.${c.getValue() as string}`)}
          </Badge>
        ),
      },
      { accessorKey: 'email', header: t('clients.columns.email'), cell: (c) => <span className="text-muted">{c.getValue() as string}</span> },
      {
        accessorKey: 'city',
        header: t('clients.columns.location'),
        cell: (c) => `${c.getValue() as string} · ${c.row.original.uf}`,
      },
      {
        id: 'policies',
        header: t('clients.columns.policies'),
        enableSorting: false,
        cell: (c) => <span className="tabular-nums">{policiesForClient(policies, c.row.original.id).length}</span>,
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
    [policies, t]
  )

  const clientPolicies = selected ? policiesForClient(policies, selected.id) : []
  const clientClaims = selected ? claimsForClient(claims, selected.id) : []

  return (
    <>
      <PageHeader title={t('clients.title')} subtitle={t('clients.subtitle')} />

      <DataTable columns={columns} data={clients} pageSize={10} />

      <Drawer open={selected !== null} onClose={() => setSelected(null)} title={selected?.name} width="max-w-lg">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar src={selected.avatar} name={selected.name} size="lg" />
              <div>
                <p className="text-base font-semibold text-heading">{selected.name}</p>
                <p className="text-sm text-muted">{t(`clients.kinds.${selected.kind}`)} · {selected.document}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Info label={t('clients.columns.email')} value={selected.email} />
              <Info label={t('clients.detail.phone')} value={selected.phone} />
              <Info label={t('clients.columns.location')} value={`${selected.city} · ${selected.uf}`} />
              <Info label={t('clients.detail.since')} value={formatDate(selected.since, lang)} />
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-heading">
                {t('clients.detail.policies')} ({clientPolicies.length})
              </h4>
              <ul className="space-y-2">
                {clientPolicies.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-lg border border-themed px-3 py-2.5 text-sm">
                    <ProductIcon product={p.product} box={28} size={14} />
                    <span className="flex-1 font-medium text-heading">{p.number}</span>
                    <span className="tabular-nums text-muted">{formatCurrency(p.premium, lang)}</span>
                    <PolicyStatusPill status={p.status} />
                  </li>
                ))}
                {clientPolicies.length === 0 && <li className="text-sm text-muted">{t('clients.detail.noPolicies')}</li>}
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-heading">
                {t('clients.detail.claims')} ({clientClaims.length})
              </h4>
              <ul className="space-y-2">
                {clientClaims.map((cl) => (
                  <li key={cl.id} className="flex items-center gap-3 rounded-lg border border-themed px-3 py-2.5 text-sm">
                    <span className="flex-1 font-medium text-heading">{cl.number}</span>
                    <span className="text-muted">{t(`claims.types.${cl.type}`)}</span>
                    <ClaimStatusPill status={cl.status} />
                  </li>
                ))}
                {clientClaims.length === 0 && <li className="text-sm text-muted">{t('clients.detail.noClaims')}</li>}
              </ul>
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
      <p className="mt-0.5 truncate text-sm font-semibold text-heading">{value}</p>
    </div>
  )
}
