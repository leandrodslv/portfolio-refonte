import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const racine = new URL('./', import.meta.url)
const DOSSIERS = ['components/', 'islands/']

const EXCEPTIONS: Record<string, string> = {
  'components/Accueil.astro':
    'assemblage de la page d’accueil : chaque partie a sa story, rendre la page entière dupliquerait les Sections',
  'components/Gabarit.astro':
    'gabarit de page (html, head, scripts) : il n’a pas de rendu isolable dans Storybook',
  'components/EssaiContenu.astro': 'composant d’essai interne, jamais affiché sur le Site',
  'components/ProjetsSection.astro':
    'Section de contenu Sanity : couverte par les tests de la page et le test visuel',
  'components/ParcoursSection.astro':
    'Section de contenu Sanity : couverte par les tests de la page et le test visuel',
  'components/CompetencesSection.astro':
    'Section de contenu Sanity : couverte par les tests de la page et le test visuel',
  'components/ServicesSection.astro':
    'Section de contenu Sanity : couverte par les tests de la page et le test visuel',
  'components/AProposSection.astro':
    'Section de contenu Sanity : couverte par les tests de la page et le test visuel',
  'components/ContactSection.astro':
    'Section de contenu Sanity : couverte par les tests de la page et le test visuel',
  'components/SelecteurLangue.astro':
    'rendu dans la barre de navigation : couvert par les stories de Navbar (Langues FR et EN)',
  'components/Seo.astro':
    'balises du <head> sans rendu visible : couvert par Seo.test.ts et les tests e2e de langue',
  'islands/Compteur.tsx': 'îlot d’essai de l’hydratation (AD-1), absent du Site',
}

function lister(dossier: string): string[] {
  return readdirSync(new URL(dossier, racine), { recursive: true, encoding: 'utf8' })
    .map((f) => f.replaceAll('\\', '/'))
    .filter((f) => !f.startsWith('ui/'))
    .filter((f) => /\.(astro|tsx)$/.test(f) && !/\.(stories|test)\.tsx$/.test(f))
    .map((f) => `${dossier}${f}`)
}

function aUneStory(fichier: string): boolean {
  const base = fichier.replace(/\.(astro|tsx)$/, '')
  return ['.stories.tsx', '.stories.ts'].some((ext) => existsSync(new URL(base + ext, racine)))
}

function listeIcones(nom: string): string[] {
  const vues = readFileSync(new URL('components/Icone.vues.ts', racine), 'utf8')
  const debut = vues.indexOf(`${nom} = [`)
  const fin = vues.indexOf('] as const', debut)
  const liste = debut === -1 || fin === -1 ? undefined : vues.slice(debut, fin)
  expect(liste, `${nom} introuvable dans Icone.vues.ts`).toBeTruthy()
  const noms = [...(liste ?? '').matchAll(/'([\w-]+)'/g)].map((m) => m[1] ?? '')
  expect(noms.length, `${nom} est vide`).toBeGreaterThan(0)
  return noms
}

const composants = DOSSIERS.flatMap(lister)

describe('couverture Storybook : composants et îlots', () => {
  it('parcourt au moins un composant et un îlot', () => {
    expect(composants.some((c) => c.startsWith('components/'))).toBe(true)
    expect(composants.some((c) => c.startsWith('islands/'))).toBe(true)
  })

  it('chaque composant a une story ou une exception justifiée', () => {
    const manquants = composants.filter((c) => !aUneStory(c) && !(c in EXCEPTIONS))
    expect(manquants, `Composants sans story : ${manquants.join(', ')}`).toEqual([])
  })

  it('aucune exception périmée', () => {
    const perimees = Object.keys(EXCEPTIONS).filter(
      (c) => !existsSync(new URL(c, racine)) || aUneStory(c),
    )
    expect(perimees, `Exceptions à retirer : ${perimees.join(', ')}`).toEqual([])
  })

  it('chaque exception porte une raison écrite', () => {
    const sansRaison = Object.entries(EXCEPTIONS)
      .filter(([, raison]) => raison.trim() === '')
      .map(([c]) => c)
    expect(sansRaison, `Exceptions sans raison : ${sansRaison.join(', ')}`).toEqual([])
  })

  it('le catalogue d’icônes suit Icone.astro', () => {
    const source = readFileSync(new URL('components/Icone.astro', racine), 'utf8')
    const bloc = /const SVG = \{([\s\S]*?)\} as const/.exec(source)?.[1]
    expect(bloc, 'bloc SVG introuvable dans Icone.astro').toBeTruthy()
    const noms = [...(bloc ?? '').matchAll(/^\s*'?([\w-]+)'?:/gm)].map((m) => m[1]).sort()
    expect(noms.length).toBeGreaterThan(0)
    expect(listeIcones('NOMS_ICONES').sort()).toEqual(noms)
  })

  it('chaque icône et chaque taille du catalogue a sa story', () => {
    const stories = readFileSync(new URL('components/Icone.stories.tsx', racine), 'utf8')
    const utilisees = new Set(
      [...stories.matchAll(/histoire\(rendus, '([\w-]+)'\)/g)].map((m) => m[1]),
    )
    const attendues = [
      ...listeIcones('NOMS_ICONES'),
      ...listeIcones('TAILLES_ICONES').map((t) => `taille-${t}`),
    ]
    const manquantes = attendues.filter((n) => !utilisees.has(n))
    expect(manquantes, `Icônes ou tailles sans story : ${manquantes.join(', ')}`).toEqual([])
  })
})
