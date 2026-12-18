import type { VuesComposants } from '../fixtures/composants-vues'
import type { Cas } from './ui/kit-types'

export default {
  repos: (v: VuesComposants): Cas => ({ props: { locale: v.locale, hero: v.hero } }),
} satisfies Record<string, (v: VuesComposants) => Cas>
