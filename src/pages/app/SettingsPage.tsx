import { useState } from 'react'
import { Formik, Form } from 'formik'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useInsuranceStore } from '@/stores/insurance'
import { PRODUCTS } from '@/data/products'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import ProductIcon from '@/components/ins/ProductIcon'
import { TextField } from '@/components/ui/FormikField'
import { LANGUAGES } from '@/i18n'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('settings.title'))
  const lang = i18n.language

  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const darkMode = useUiStore((s) => s.darkMode)
  const setDarkMode = useUiStore((s) => s.setDarkMode)
  const notify = useUiStore((s) => s.notifySuccess)
  const products = useInsuranceStore((s) => s.products)

  const [tab, setTab] = useState(0)
  const [notifs, setNotifs] = useState({ newQuotes: true, claimUpdates: true, renewals: true, marketing: false })

  const ProfileTab = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '' }}
      onSubmit={(values) => {
        updateProfile(values)
        notify(t('settings.savedToast'))
      }}
    >
      <Form className="max-w-lg space-y-5">
        <TextField name="name" label={t('settings.profile.name')} />
        <TextField name="email" label={t('settings.profile.email')} type="email" />
        <TextField name="role" label={t('settings.profile.role')} />
        <div>
          <label className="mb-2 block text-sm font-medium text-heading">{t('settings.profile.language')}</label>
          <select
            value={lang}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
            className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-themed p-4">
          <div>
            <p className="text-sm font-medium text-heading">{t('settings.profile.darkMode')}</p>
            <p className="text-xs text-muted">{t('settings.profile.darkModeHint')}</p>
          </div>
          <SwitchToggle checked={darkMode} onChange={setDarkMode} />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
          {t('common.save')}
        </button>
      </Form>
    </Formik>
  )

  const BrokerageTab = (
    <Formik
      initialValues={{ brokerage: user?.brokerage ?? '', susep: 'SUSEP 204-1', phone: '0800 123 4567' }}
      onSubmit={() => notify(t('settings.savedToast'))}
    >
      <Form className="max-w-lg space-y-5">
        <TextField name="brokerage" label={t('settings.brokerage.name')} />
        <TextField name="susep" label={t('settings.brokerage.susep')} />
        <TextField name="phone" label={t('settings.brokerage.phone')} />
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
          {t('common.save')}
        </button>
      </Form>
    </Formik>
  )

  const ProductsTab = (
    <div className="space-y-3">
      <p className="text-sm text-muted">{t('settings.products.hint')}</p>
      {products.map((p) => (
        <div key={p.type} className="flex items-center gap-4 rounded-xl border border-themed p-4">
          <ProductIcon product={p.type} box={40} size={20} />
          <div className="flex-1">
            <p className="text-sm font-medium text-heading">{t(`products.names.${p.type}`)}</p>
            <p className="text-xs text-muted">
              {formatCurrency(p.premiumFrom, lang)} – {formatCurrency(p.premiumTo, lang)} {t('common.perMonth')}
            </p>
          </div>
          <SwitchToggle checked onChange={() => notify(t('settings.savedToast'))} />
        </div>
      ))}
    </div>
  )

  const NotificationsTab = (
    <div className="max-w-lg space-y-3">
      {(Object.keys(notifs) as Array<keyof typeof notifs>).map((key) => (
        <div key={key} className="flex items-center justify-between rounded-xl border border-themed p-4">
          <div>
            <p className="text-sm font-medium text-heading">{t(`settings.notifications.${key}.title`)}</p>
            <p className="text-xs text-muted">{t(`settings.notifications.${key}.desc`)}</p>
          </div>
          <SwitchToggle checked={notifs[key]} onChange={(v) => setNotifs((n) => ({ ...n, [key]: v }))} />
        </div>
      ))}
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <div className="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: ProfileTab },
            { label: t('settings.tabs.brokerage'), icon: 'building', content: BrokerageTab },
            { label: t('settings.tabs.products'), icon: 'layers', content: ProductsTab },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: NotificationsTab },
          ]}
        />
      </div>
    </>
  )
}
