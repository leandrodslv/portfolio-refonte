import type { VuesComposants } from '../fixtures/composants-vues'
import type { Cas } from './ui/kit-types'

export const NOMS_ICONES = [
  'arrow-up-right',
  'code-xml',
  'graduation-cap',
  'grip-horizontal',
  'layout-template',
  'map-pin',
  'pen-tool',
  'send',
  'sparkles',
  'clapperboard',
] as const

export const TAILLES_ICONES = ['sm', 'md', 'lg', 'watermark'] as const

type Fabrique = (v: VuesComposants) => Cas

const parNom = Object.fromEntries(
  NOMS_ICONES.map((nom): [string, Fabrique] => [nom, () => ({ props: { nom } })]),
)
const parTaille = Object.fromEntries(
  TAILLES_ICONES.map((taille): [string, Fabrique] => [
    `taille-${taille}`,
    () => ({ props: { nom: 'sparkles', taille } }),
  ]),
)

export default { ...parNom, ...parTaille } satisfies Record<string, Fabrique>
