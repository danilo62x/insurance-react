import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { TextField, TextAreaField, SelectField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

const CHANNELS = [
  { icon: 'phone-call', key: 'phone', value: '0800 123 4567' },
  { icon: 'mail', key: 'email', value: 'contato@segurosbrasil.com.br' },
  { icon: 'map-pin', key: 'address', value: 'Av. Paulista, 1000 — São Paulo, SP' },
]

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.contact'))
  const notify = useUiStore((s) => s.notifySuccess)

  const schema = Yup.object({
    name: Yup.string().required(t('contact.errors.name')),
    email: Yup.string().email(t('contact.errors.email')).required(t('contact.errors.email')),
    message: Yup.string().min(10, t('contact.errors.message')).required(t('contact.errors.message')),
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-heading">{t('contact.title')}</h1>
        <p className="mt-4 text-lg text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {CHANNELS.map((c) => (
            <div key={c.key} className="surface-card flex items-start gap-4 rounded-2xl border p-5 shadow-theme-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={c.icon} size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold text-heading">{t(`contact.channels.${c.key}`)}</p>
                <p className="mt-0.5 text-sm text-muted">{c.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <Formik
            initialValues={{ name: '', email: '', subject: 'cotacao', message: '' }}
            validationSchema={schema}
            onSubmit={(values, { resetForm }) => {
              notify(t('contact.sentToast'))
              resetForm()
            }}
          >
            <Form className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField name="name" label={t('contact.name')} placeholder={t('quote.namePlaceholder')} />
                <TextField name="email" label={t('contact.email')} type="email" placeholder="seu@email.com" />
              </div>
              <SelectField name="subject" label={t('contact.subject')}>
                <option value="cotacao">{t('contact.subjects.quote')}</option>
                <option value="sinistro">{t('contact.subjects.claim')}</option>
                <option value="suporte">{t('contact.subjects.support')}</option>
                <option value="outro">{t('contact.subjects.other')}</option>
              </SelectField>
              <TextAreaField name="message" label={t('contact.message')} rows={5} placeholder={t('contact.messagePlaceholder')} />
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                <IconBase name="send" size={16} /> {t('contact.send')}
              </button>
            </Form>
          </Formik>
        </div>
      </div>
    </div>
  )
}
