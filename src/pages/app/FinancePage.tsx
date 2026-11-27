import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { financeTotals, clientName, policyNumber } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/ins/KpiCard'
import Badge from '@/components/ui/Badge'
import DataTable from '@/components/ui/DataTable'
import Tabs from '@/components/ui/Tabs'
import type { Payment, PaymentStatus } from '@/data/types'

const STATUS_COLOR: Record<PaymentStatus, 'success' | 'warning' | 'error'> = {
  pago: 'success',
  pendente: 'warning',
  atrasado: 'error',
}

export default function FinancePage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('finance.title'))
  const lang = i18n.language

  const payments = useInsuranceStore((s) => s.payments)
  const clients = useInsuranceStore((s) => s.clients)
  const policies = useInsuranceStore((s) => s.policies)
  const [tab, setTab] = useState(0)

  const totals = useMemo(() => financeTotals(payments), [payments])
  const premiums = useMemo(() => payments.filter((p) => p.kind === 'premio'), [payments])
  const commissions = useMemo(() => payments.filter((p) => p.kind === 'comissao'), [payments])

  const baseColumns = useMemo<ColumnDef<Payment, any>[]>(
    () => [
      {
        accessorKey: 'policyId',
        header: t('finance.columns.policy'),
        cell: (c) => <span className="font-medium text-heading">{policyNumber(policies, c.getValue() as number)}</span>,
      },
      {
        accessorKey: 'clientId',
        header: t('finance.columns.client'),
        cell: (c) => clientName(clients, c.getValue() as number),
      },
      {
        accessorKey: 'date',
        header: t('finance.columns.date'),
        cell: (c) => <span className="text-muted">{formatDate(c.getValue() as string, lang)}</span>,
      },
      {
        accessorKey: 'amount',
        header: t('finance.columns.amount'),
        cell: (c) => <span className="tabular-nums text-heading">{formatCurrency(c.getValue() as number, lang)}</span>,
      },
      {
        accessorKey: 'status',
        header: t('finance.columns.status'),
        cell: (c) => (
          <Badge color={STATUS_COLOR[c.getValue() as PaymentStatus]}>{t(`finance.statuses.${c.getValue() as string}`)}</Badge>
        ),
      },
    ],
    [clients, policies, lang, t]
  )

  return (
    <>
      <PageHeader title={t('finance.title')} subtitle={t('finance.subtitle')} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('finance.kpi.received')} value={formatCurrency(totals.premiumsPaid, lang)} icon="check-circle" accent="success" />
        <KpiCard title={t('finance.kpi.pending')} value={formatCurrency(totals.premiumsPending, lang)} icon="clock" accent="warning" />
        <KpiCard title={t('finance.kpi.overdue')} value={formatCurrency(totals.premiumsOverdue, lang)} icon="alert-triangle" accent="error" />
        <KpiCard title={t('finance.kpi.commissions')} value={formatCurrency(totals.commissions, lang)} icon="percent" accent="brand" />
      </div>

      <div className="mt-6 surface-card rounded-2xl border p-5 shadow-theme-sm">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            {
              label: t('finance.tabs.premiums'),
              icon: 'dollar',
              content: <DataTable columns={baseColumns} data={premiums} pageSize={8} />,
            },
            {
              label: t('finance.tabs.commissions'),
              icon: 'percent',
              content: <DataTable columns={baseColumns} data={commissions} pageSize={8} />,
            },
          ]}
        />
      </div>
    </>
  )
}
