import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CLAIMS, CLIENTS, PAYMENTS, POLICIES, PREMIUM_SERIES, QUOTES } from '@/data/mock'
import { PRODUCTS, getProduct } from '@/data/products'
import type {
  Claim,
  ClaimStatus,
  Client,
  Payment,
  Policy,
  PolicyStatus,
  Product,
  ProductType,
  Quote,
  QuoteStage,
  SeriesPoint,
} from '@/data/types'

const PRODUCT_PREFIX: Record<ProductType, string> = {
  auto: 'AUT',
  vida: 'VID',
  residencial: 'RES',
  saude: 'SAU',
  viagem: 'VIA',
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

interface InsuranceState {
  products: Product[]
  policies: Policy[]
  quotes: Quote[]
  claims: Claim[]
  clients: Client[]
  payments: Payment[]
  premiumSeries: SeriesPoint[]

  // ---- Quotes (pipeline) ----
  createQuote: (q: Omit<Quote, 'id' | 'ref' | 'createdAt' | 'stage'> & { stage?: QuoteStage }) => Quote
  moveQuoteStage: (id: number, stage: QuoteStage) => void
  convertQuoteToPolicy: (id: number) => Policy | null

  // ---- Policies ----
  setPolicyStatus: (id: number, status: PolicyStatus) => void

  // ---- Claims ----
  openClaim: (c: Omit<Claim, 'id' | 'number' | 'timeline' | 'status'> & { status?: ClaimStatus }) => Claim
  setClaimStatus: (id: number, status: ClaimStatus, note?: string) => void

  reset: () => void
}

let policySeq = 1000
let quoteSeq = 1000
let claimSeq = 1000
const nextPolicyId = () => ++policySeq
const nextQuoteId = () => ++quoteSeq
const nextClaimId = () => ++claimSeq

export const useInsuranceStore = create<InsuranceState>()(
  persist(
    (set, get) => ({
      products: PRODUCTS,
      policies: POLICIES,
      quotes: QUOTES,
      claims: CLAIMS,
      clients: CLIENTS,
      payments: PAYMENTS,
      premiumSeries: PREMIUM_SERIES,

      createQuote(input) {
        const id = nextQuoteId()
        const quote: Quote = {
          ...input,
          id,
          ref: `COT-2024-${String(id).padStart(4, '0')}`,
          stage: input.stage ?? 'nova',
          createdAt: today(),
        }
        set({ quotes: [quote, ...get().quotes] })
        return quote
      },

      moveQuoteStage(id, stage) {
        set({ quotes: get().quotes.map((q) => (q.id === id ? { ...q, stage } : q)) })
      },

      convertQuoteToPolicy(id) {
        const quote = get().quotes.find((q) => q.id === id)
        if (!quote) return null

        // Ensure a client exists for the lead.
        let clientId = quote.clientId
        let clients = get().clients
        if (clientId == null) {
          const newId = Math.max(0, ...clients.map((c) => c.id)) + 1
          const handle = quote.leadName.toLowerCase().replace(/[^a-z]+/g, '.')
          const client: Client = {
            id: newId,
            name: quote.leadName,
            kind: 'pf',
            email: quote.leadEmail || `${handle}@email.com`,
            phone: '(11) 90000-0000',
            document: '000.000.000-00',
            city: 'São Paulo',
            uf: 'SP',
            since: today(),
          }
          clients = [client, ...clients]
          clientId = newId
        }

        const start = today()
        const end = new Date()
        end.setFullYear(end.getFullYear() + 1)
        const product = getProduct(quote.product)
        const count = quote.product === 'viagem' ? 1 : 12
        const each = Math.round((quote.estimatedPremium / count) * 100) / 100
        const pid = nextPolicyId()
        const policy: Policy = {
          id: pid,
          number: `${PRODUCT_PREFIX[quote.product]}-2024-${String(pid).padStart(5, '0')}`,
          product: quote.product,
          clientId,
          startDate: start,
          endDate: end.toISOString().slice(0, 10),
          status: 'ativa',
          premium: quote.estimatedPremium,
          insuredAmount: quote.insuredAmount,
          installments: Array.from({ length: count }, (_, i) => {
            const d = new Date(start)
            d.setMonth(d.getMonth() + i)
            return { number: i + 1, dueDate: d.toISOString().slice(0, 10), amount: each, paid: i === 0 }
          }),
          coverages: product.coverages.map((c) => c.key),
        }

        set({
          clients,
          policies: [policy, ...get().policies],
          quotes: get().quotes.map((q) => (q.id === id ? { ...q, stage: 'aceita', clientId } : q)),
        })
        return policy
      },

      setPolicyStatus(id, status) {
        set({ policies: get().policies.map((p) => (p.id === id ? { ...p, status } : p)) })
      },

      openClaim(input) {
        const id = nextClaimId()
        const status = input.status ?? 'aberto'
        const claim: Claim = {
          ...input,
          id,
          number: `SIN-2024-${String(id).padStart(4, '0')}`,
          status,
          timeline: [
            { status: 'registrado', date: today(), note: 'opened' },
            { status, date: today(), note: status },
          ],
        }
        set({ claims: [claim, ...get().claims] })
        return claim
      },

      setClaimStatus(id, status, note) {
        set({
          claims: get().claims.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status,
                  timeline: [...c.timeline, { status, date: today(), note: note ?? status }],
                }
              : c
          ),
        })
      },

      reset() {
        set({
          products: PRODUCTS,
          policies: POLICIES,
          quotes: QUOTES,
          claims: CLAIMS,
          clients: CLIENTS,
          payments: PAYMENTS,
          premiumSeries: PREMIUM_SERIES,
        })
      },
    }),
    {
      name: 'in-insurance',
      partialize: (s) => ({
        policies: s.policies,
        quotes: s.quotes,
        claims: s.claims,
        clients: s.clients,
      }),
    }
  )
)
