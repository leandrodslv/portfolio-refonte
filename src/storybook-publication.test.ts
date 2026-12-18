import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const lire = (chemin: string) => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8')

const pages = lire('.github/workflows/storybook-pages.yml')
const ci = lire('.github/workflows/ci.yml')

describe('workflow de publication Storybook', () => {
  it('se déclenche uniquement sur un push dans dev', () => {
    expect(pages).toMatch(/on:\s*\n\s+push:\s*\n\s+branches: \[dev\]/)
    expect(pages).not.toMatch(/pull_request/)
  })

  it('limite les permissions d’écriture au seul job de déploiement', () => {
    const [haut, ...jobs] = pages.split(/\njobs:\n/)
    expect(haut).toMatch(/\npermissions:\n\s+contents: read\n/)
    expect(haut).not.toMatch(/pages: write|id-token: write/)
    const blocs = jobs.join('').split(/\n {2}(?=[\w-]+:\s*\n)/)
    const avecEcriture = blocs.filter((bloc) => /pages: write|id-token: write/.test(bloc))
    expect(avecEcriture).toHaveLength(1)
    expect(avecEcriture[0]).toMatch(/deploy-pages/)
    expect(avecEcriture[0]).toMatch(/pages: write/)
    expect(avecEcriture[0]).toMatch(/id-token: write/)
  })

  it('épingle chaque action par SHA de 40 caractères', () => {
    const actions = [...pages.matchAll(/uses:\s*(\S+)/g)].map((m) => m[1])
    expect(actions.length).toBeGreaterThan(0)
    for (const action of actions) expect(action).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/)
  })

  it('n’utilise aucun secret ni variable de dépôt', () => {
    expect(pages).not.toMatch(/secrets\.(?!GITHUB_TOKEN)/)
    expect(pages).not.toMatch(/vars\./)
  })

  it('ne coupe pas un déploiement en cours', () => {
    expect(pages).toMatch(/cancel-in-progress: false/)
  })
})

describe('noindex du Storybook publié', () => {
  it('déclare la meta noindex dans l’iframe et dans le gestionnaire', () => {
    for (const fichier of ['.storybook/preview-head.html', '.storybook/manager-head.html']) {
      expect(lire(fichier)).toContain('<meta name="robots" content="noindex"')
    }
  })

  it('publie un robots.txt qui interdit tout', () => {
    expect(lire('.storybook/public/robots.txt')).toMatch(/User-agent: \*\s+Disallow: \/\s*$/)
    expect(lire('.storybook/main.ts')).toMatch(/staticDirs:\s*\['\.\/public'\]/)
  })

  it('ne dépend d’aucun secret dans la configuration Storybook', () => {
    expect(lire('.storybook/main.ts')).not.toMatch(/process\.env|import\.meta\.env/)
  })
})

describe('build Storybook', () => {
  const build = new URL('../storybook-static/', import.meta.url)
  const present = existsSync(new URL('index.html', build))
  const requis = Boolean(process.env.STORYBOOK_BUILD_REQUIS)

  const fichiers = (dossier: URL): URL[] =>
    readdirSync(dossier, { withFileTypes: true }).flatMap((entree) =>
      entree.isDirectory()
        ? fichiers(new URL(`${entree.name}/`, dossier))
        : [new URL(entree.name, dossier)],
    )

  it.runIf(requis)('est présent quand la CI le construit', () => {
    expect(present, 'storybook-static/ absent : lancer npm run build-storybook').toBe(true)
  })

  it.skipIf(!present)('contient noindex et robots.txt, sans secret', () => {
    for (const page of ['index.html', 'iframe.html']) {
      expect(readFileSync(new URL(page, build), 'utf8')).toContain(
        '<meta name="robots" content="noindex"',
      )
    }
    expect(readFileSync(new URL('robots.txt', build), 'utf8')).toMatch(/Disallow: \/\s*$/m)
    const interdit = /SANITY_READ_TOKEN|RESEND_API_KEY|sk-[A-Za-z0-9]{30,}/
    for (const fichier of fichiers(build).filter((f) => /\.(html|js|json)$/.test(f.pathname))) {
      expect(readFileSync(fichier, 'utf8'), fichier.pathname).not.toMatch(interdit)
    }
  })
})

describe('CI et Storybook', () => {
  it('exige le job stories dans ci-ok', () => {
    const needs = /ci-ok:[\s\S]*?needs:\s*\[([\s\S]*?)\]/.exec(ci)?.[1] ?? ''
    expect(needs).toMatch(/\bstories\b/)
  })
})
