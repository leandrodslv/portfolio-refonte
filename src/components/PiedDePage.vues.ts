import type { VuesComposants } from '../fixtures/composants-vues'
import type { Cas } from './ui/kit-types'

export default {
  repos: (v: VuesComposants): Cas => ({
    props: { locale: v.locale, pied: v.pied, site: v.site },
  }),
} satisfies Record<string, (v: VuesComposants) => Cas>
