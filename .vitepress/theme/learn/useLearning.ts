import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { localeForLanguage, prefixRoute } from '../../../etc/locales'
import labels from './labels.json'

export function useLearning() {
  const { lang } = useData()
  const locale = computed(() => localeForLanguage(lang.value))
  const t = computed(() => labels[locale.value.key as keyof typeof labels])
  const link = (route: string) => withBase(prefixRoute(route, locale.value))
  return { locale, t, link }
}
