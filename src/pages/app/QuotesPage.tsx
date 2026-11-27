import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useInsuranceStore } from '@/stores/insurance'
import { useUiStore } from '@/stores/ui'
import { QUOTE_STAGES, PRODUCT_TYPES, estimatePremium } from '@/data/products'
import { quotesByStage } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import QuoteCard from '@/components/ins/QuoteCard'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'
import type { ProductType, QuoteStage } from '@/data/types'

export default function QuotesPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('quotes.title'))
  const lang = i18n.language

  const quotes = useInsuranceStore((s) => s.quotes)
  const moveQuoteStage = useInsuranceStore((s) => s.moveQuoteStage)
  const convertQuoteToPolicy = useInsuranceStore((s) => s.convertQuoteToPolicy)
  const createQuote = useInsuranceStore((s) => s.createQuote)
  const notify = useUiStore((s) => s.notifySuccess)

  const [dragId, setDragId] = useState<number | null>(null)
  const [overStage, setOverStage] = useState<QuoteStage | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [convertId, setConvertId] = useState<number | null>(null)

  const grouped = useMemo(() => quotesByStage(quotes), [quotes])
  const convertQuote = quotes.find((q) => q.id === convertId) ?? null

  function handleDragStart(e: React.DragEvent, id: number) {
    setDragId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(id))
  }
  function handleDrop(stage: QuoteStage) {
    if (dragId != null) {
      const quote = quotes.find((q) => q.id === dragId)
      if (quote && quote.stage !== stage) {
        moveQuoteStage(dragId, stage)
        notify(t('quotes.moved', { stage: t(`quotes.stages.${stage}`) }))
      }
    }
    setDragId(null)
    setOverStage(null)
  }

  function doConvert() {
    if (convertId == null) return
    const policy = convertQuoteToPolicy(convertId)
    setConvertId(null)
    if (policy) notify(t('quotes.convertedToast', { number: policy.number }))
  }

  const schema = Yup.object({
    leadName: Yup.string().required(t('quotes.errors.name')),
    estimatedPremium: Yup.number().min(0).required(t('quotes.errors.premium')),
    insuredAmount: Yup.number().min(0).required(t('quotes.errors.insured')),
  })

  return (
    <>
      <PageHeader
        title={t('quotes.title')}
        subtitle={t('quotes.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('quotes.new')}
          </button>
        }
      />

      <div className="flex gap-4 overflow-x-auto pb-4">
        {QUOTE_STAGES.map((stage) => {
          const list = grouped[stage.id] ?? []
          const total = list.reduce((s, q) => s + q.estimatedPremium, 0)
          const isOver = overStage === stage.id
          return (
            <div
              key={stage.id}
              onDragOver={(e) => {
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                if (overStage !== stage.id) setOverStage(stage.id)
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverStage(null)
              }}
              onDrop={() => handleDrop(stage.id)}
              className={`flex w-72 shrink-0 flex-col rounded-2xl border p-3 transition ${
                isOver ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed surface-card'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                  <span className="text-sm font-semibold text-heading">{t(`quotes.stages.${stage.id}`)}</span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
                    {list.length}
                  </span>
                </div>
              </div>
              <p className="mb-3 text-xs font-medium text-muted">{formatCurrency(total, lang)}</p>

              <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style={{ minHeight: 80 }}>
                {list.map((quote) => (
                  <div key={quote.id} className="group/card relative">
                    <QuoteCard
                      quote={quote}
                      dragging={dragId === quote.id}
                      onDragStart={handleDragStart}
                      onDragEnd={() => {
                        setDragId(null)
                        setOverStage(null)
                      }}
                    />
                    {(quote.stage === 'aceita' || quote.stage === 'enviada') && (
                      <button
                        type="button"
                        onClick={() => setConvertId(quote.id)}
                        className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 py-1.5 text-xs font-medium text-brand-600 transition hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-400"
                      >
                        <IconBase name="shield-check" size={13} /> {t('quotes.convert')}
                      </button>
                    )}
                  </div>
                ))}
                {list.length === 0 && (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-6 text-xs text-muted">
                    {t('quotes.dropHere')}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* New quote modal */}
      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('quotes.newModalTitle')} size="md">
        <Formik
          initialValues={{
            leadName: '',
            leadEmail: '',
            product: 'auto' as ProductType,
            estimatedPremium: 2400,
            insuredAmount: 80000,
            stage: 'nova' as QuoteStage,
          }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting, resetForm }) => {
            createQuote({
              product: values.product,
              clientId: null,
              leadName: values.leadName,
              leadEmail: values.leadEmail,
              estimatedPremium: Number(values.estimatedPremium),
              insuredAmount: Number(values.insuredAmount),
              stage: values.stage,
              summary: `${t(`products.names.${values.product}`)}`,
            })
            notify(t('quotes.createdToast'))
            setSubmitting(false)
            resetForm()
            setModalOpen(false)
          }}
        >
          {({ values, setFieldValue }) => (
            <Form className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <TextField name="leadName" label={t('quotes.fields.name')} placeholder={t('quote.namePlaceholder')} />
                <TextField name="leadEmail" label={t('quotes.fields.email')} type="email" placeholder="lead@email.com" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <SelectField name="product" label={t('quotes.fields.product')}>
                  {PRODUCT_TYPES.map((p) => (
                    <option key={p} value={p}>{t(`products.names.${p}`)}</option>
                  ))}
                </SelectField>
                <SelectField name="stage" label={t('quotes.fields.stage')}>
                  {QUOTE_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>{t(`quotes.stages.${s.id}`)}</option>
                  ))}
                </SelectField>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <TextField name="insuredAmount" label={t('quotes.fields.insured')} type="number" min={0} />
                <TextField name="estimatedPremium" label={t('quotes.fields.premium')} type="number" min={0} />
              </div>
              <button
                type="button"
                onClick={() =>
                  setFieldValue(
                    'estimatedPremium',
                    estimatePremium({ product: values.product, age: 35, insuredAmount: Number(values.insuredAmount), tier: 'intermediario' })
                  )
                }
                className="flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                <IconBase name="percent" size={13} /> {t('quotes.autoEstimate')}
              </button>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {t('common.cancel')}
                </button>
                <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  {t('quotes.create')}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </ModalBase>

      {/* Convert confirmation */}
      <ModalBase
        open={convertId !== null}
        onClose={() => setConvertId(null)}
        title={t('quotes.convertTitle')}
        size="sm"
        footer={(close) => (
          <>
            <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {t('common.cancel')}
            </button>
            <button type="button" onClick={doConvert} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {t('quotes.convertConfirm')}
            </button>
          </>
        )}
      >
        {convertQuote && (
          <p className="text-sm text-muted">
            {t('quotes.convertBody', {
              name: convertQuote.leadName,
              product: t(`products.names.${convertQuote.product}`),
              premium: formatCurrency(convertQuote.estimatedPremium, lang),
            })}
          </p>
        )}
      </ModalBase>
    </>
  )
}
