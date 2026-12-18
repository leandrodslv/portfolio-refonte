import type { Meta, StoryObj } from '@storybook/preact-vite'
import { histoire } from './ui/stories-kit'
import rendus from './Hero.astro?vues'

const meta = {
  title: 'Composants/Hero',
  parameters: {
    a11y: {
      // La matrice répète le même repère (3 Thèmes x 2 Langues) sur une seule page : il est unique sur le Site.
      config: { rules: [{ id: 'landmark-unique', enabled: false }] },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Repos: Story = histoire(rendus, 'repos')
