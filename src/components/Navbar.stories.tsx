import { expect, userEvent, waitFor, within } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook/preact-vite'
import { initialiserMenus } from '../islands/menu'
import { vuesComposants } from '../fixtures/composants-vues'
import { histoire } from './ui/stories-kit'
import rendus from './Navbar.astro?vues'

const meta = {
  title: 'Composants/Navbar',
  parameters: {
    a11y: {
      // La matrice répète le même repère (3 Thèmes x 2 Langues) sur une seule page : il est unique sur le Site.
      config: { rules: [{ id: 'landmark-unique', enabled: false }] },
    },
  },
  // La pile de superpositions est un état de module : un menu laissé ouvert piégerait le Tab de la story suivante.
  afterEach: async () => {
    await userEvent.keyboard('{Escape}')
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

type Contexte = { canvasElement: HTMLElement }

const libelles = vuesComposants('fr').site.menu

function premierMenu(canvasElement: HTMLElement): HTMLElement {
  const racine = canvasElement.querySelector<HTMLElement>('[data-menu]')
  if (racine === null) throw new Error('Aucun menu dans la story.')
  initialiserMenus(racine.parentElement ?? canvasElement)
  return racine
}

function bouton(racine: HTMLElement): HTMLButtonElement {
  return within(racine).getByRole('button', { name: libelles.ouvrir })
}

async function ouvrirMenu(racine: HTMLElement): Promise<HTMLButtonElement> {
  const declencheur = bouton(racine)
  await userEvent.click(declencheur)
  await waitFor(() => expect(declencheur).toHaveAttribute('aria-expanded', 'true'))
  return declencheur
}

export const Repos: Story = histoire(rendus, 'repos')

export const Focus: Story = {
  ...histoire(rendus, 'focus'),
  play: async ({ canvasElement }: Contexte) => {
    const racine = premierMenu(canvasElement)
    for (let essai = 0; essai < 6; essai++) {
      await userEvent.tab()
      if (document.activeElement === within(racine).queryByRole('button')) break
    }
    await expect(within(racine).getByRole('button')).toHaveFocus()
  },
}

export const MenuFerme: Story = {
  ...histoire(rendus, 'menuFerme'),
  play: async ({ canvasElement }: Contexte) => {
    const racine = premierMenu(canvasElement)
    const declencheur = bouton(racine)
    await expect(declencheur).toHaveAttribute('aria-expanded', 'false')
    const panneau = racine.querySelector('[data-menu-panneau]')
    await expect(panneau?.id).toBeTruthy()
    await expect(declencheur).toHaveAttribute('aria-controls', panneau?.id ?? '')
  },
}

export const MenuOuvert: Story = {
  ...histoire(rendus, 'menuOuvert'),
  play: async ({ canvasElement }: Contexte) => {
    await ouvrirMenu(premierMenu(canvasElement))
  },
}

export const Clavier: Story = {
  ...histoire(rendus, 'clavier'),
  play: async ({ canvasElement }: Contexte) => {
    const racine = premierMenu(canvasElement)
    const declencheur = bouton(racine)
    for (let essai = 0; essai < 6; essai++) {
      if (document.activeElement === declencheur) break
      await userEvent.tab()
    }
    await expect(declencheur).toHaveFocus()
    await expect(declencheur).toHaveAttribute('aria-expanded', 'false')

    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(declencheur).toHaveAttribute('aria-expanded', 'true'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(declencheur).toHaveAttribute('aria-expanded', 'false'))
    await expect(declencheur).toHaveFocus()

    await userEvent.keyboard(' ')
    await waitFor(() => expect(declencheur).toHaveAttribute('aria-expanded', 'true'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(declencheur).toHaveAttribute('aria-expanded', 'false'))
    await expect(declencheur).toHaveFocus()
  },
}
