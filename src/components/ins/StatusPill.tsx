import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { ClaimStatus, PolicyStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const POLICY_MAP: Record<PolicyStatus, { color: Color; icon: string }> = {
  ativa: { color: 'success', icon: 'check-circle' },
  pendente: { color: 'warning', icon: 'clock' },
  vencida: { color: 'error', icon: 'alert-triangle' },
  cancelada: { color: 'gray', icon: 'x-circle' },
}

const CLAIM_MAP: Record<ClaimStatus, { color: Color; icon: string }> = {
  aberto: { color: 'brand', icon: 'file-text' },
  analise: { color: 'warning', icon: 'clock' },
  aprovado: { color: 'success', icon: 'thumbs-up' },
  negado: { color: 'error', icon: 'x-circle' },
  pago: { color: 'success', icon: 'check-circle' },
}

export function PolicyStatusPill({ status }: { status: PolicyStatus }) {
  const { t } = useTranslation()
  const cfg = POLICY_MAP[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`policies.statuses.${status}`)}
    </Badge>
  )
}

export function ClaimStatusPill({ status }: { status: ClaimStatus }) {
  const { t } = useTranslation()
  const cfg = CLAIM_MAP[status]
  return (
    <Badge color={cfg.color} icon={cfg.icon}>
      {t(`claims.statuses.${status}`)}
    </Badge>
  )
}
