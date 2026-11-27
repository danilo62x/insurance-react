import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { estimatePremium } from '@/data/products'
import type { QuoteDraft } from '@/data/types'

export const EMPTY_DRAFT: QuoteDraft = {
  product: 'auto',
  age: 35,
  insuredAmount: 80000,
  tier: 'intermediario',
  name: '',
  email: '',
  estimate: null,
}

interface QuoteDraftState {
  draft: QuoteDraft
  update: (patch: Partial<QuoteDraft>) => void
  compute: () => number
  reset: () => void
}

/** Public quote form draft — persisted so a half-filled quote survives reloads. */
export const useQuoteDraftStore = create<QuoteDraftState>()(
  persist(
    (set, get) => ({
      draft: EMPTY_DRAFT,
      update(patch) {
        set({ draft: { ...get().draft, ...patch } })
      },
      compute() {
        const d = get().draft
        const estimate = estimatePremium({
          product: d.product,
          age: d.age,
          insuredAmount: d.insuredAmount,
          tier: d.tier,
        })
        set({ draft: { ...d, estimate } })
        return estimate
      },
      reset() {
        set({ draft: EMPTY_DRAFT })
      },
    }),
    { name: 'in-quote-draft' }
  )
)
