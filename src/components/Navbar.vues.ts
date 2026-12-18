import type { VuesComposants } from '../fixtures/composants-vues'
import type { Cas } from './ui/kit-types'

const vue = (v: VuesComposants): Cas => ({ props: { locale: v.locale, site: v.site } })

export default {
  repos: vue,
  focus: vue,
  menuOuvert: vue,
  menuFerme: vue,
  clavier: vue,
} satisfies Record<string, (v: VuesComposants) => Cas>
