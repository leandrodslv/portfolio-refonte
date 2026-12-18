import { readFileSync } from 'node:fs'
import { afterAll, describe, expect, it } from 'vitest'
import { fermerRendu, rendreAstro, rendreVariantes, rendreVues } from '../../.storybook/astro-html'

afterAll(fermerRendu)

describe('rendu des composants .astro dans Storybook', () => {
  it('rend RobotsMeta en HTML', async () => {
    expect(await rendreAstro('/src/components/RobotsMeta.astro')).toContain(
      '<meta name="robots" content="noindex">',
    )
  })

  it('échoue en nommant un composant introuvable', async () => {
    await expect(rendreAstro('/src/components/Inexistant.astro')).rejects.toThrow(/Inexistant/)
  })

  it('rend Navbar avec ses vues en FR et en EN', async () => {
    const rendu = (await rendreVues('/src/components/Navbar.astro'))['repos']
    expect(rendu?.fr).toContain('Ouvrir le menu')
    expect(rendu?.en).toContain('Open the menu')
    expect(rendu?.fr).not.toBe(rendu?.en)
  })

  it('rend toujours les variantes du kit', async () => {
    const rendus = await rendreVariantes('/src/components/ui/Badge.astro')
    expect(rendus['categorie']?.fr).toContain('Site web')
    expect(rendus['categorie']?.en).toContain('Website')
  })

  it('échoue en nommant le fichier .vues.ts manquant', async () => {
    await expect(rendreVues('/src/components/RobotsMeta.astro')).rejects.toThrow(
      /\.vues\.ts.*RobotsMeta\.vues\.ts/,
    )
  })

  it('consigne la décision dans le spine (AD-19)', () => {
    const spine = readFileSync(
      new URL(
        '../../_bmad-output/planning-artifacts/architecture/architecture-refonte portfolio-2026-11-19/ARCHITECTURE-SPINE.md',
        import.meta.url,
      ),
      'utf8',
    )
    expect(spine).toMatch(/### AD-19 — .*Storybook/)
  })
})
