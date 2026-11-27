import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const VALUES = [
  { icon: 'shield-check', key: 'trust' },
  { icon: 'heart-pulse', key: 'care' },
  { icon: 'zap', key: 'agility' },
]

const STATS = [
  { value: '2009', key: 'founded' },
  { value: '+250k', key: 'clients' },
  { value: '480', key: 'team' },
  { value: '26', key: 'states' },
]

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.about'))

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-heading">{t('about.title')}</h1>
        <p className="mt-4 text-lg text-muted">{t('about.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-6 rounded-3xl bg-brand-500 p-10 text-white sm:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.key} className="text-center">
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="mt-1 text-sm text-brand-100">{t(`about.stats.${s.key}`)}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <h2 className="text-xl font-bold text-heading">{t('about.missionTitle')}</h2>
          <p className="mt-3 text-sm text-muted">{t('about.missionBody')}</p>
        </div>
        <div className="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <h2 className="text-xl font-bold text-heading">{t('about.visionTitle')}</h2>
          <p className="mt-3 text-sm text-muted">{t('about.visionBody')}</p>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-center text-2xl font-bold text-heading">{t('about.valuesTitle')}</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.key} className="surface-card rounded-2xl border p-6 text-center shadow-theme-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={v.icon} size={26} />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-heading">{t(`about.values.${v.key}.title`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`about.values.${v.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
