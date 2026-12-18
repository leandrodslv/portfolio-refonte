import type { Meta, StoryObj } from '@storybook/preact-vite'
import { histoire } from './ui/stories-kit'
import rendus from './PiedDePage.astro?vues'

// Écart de contraste conservé par fidélité, consigné dans docs/ajustements-visuels.md (FR-23).
const meta = {
  title: 'Composants/PiedDePage',
  parameters: {
    a11y: {
      config: {
        rules: [
          { id: 'color-contrast', enabled: false },
          { id: 'landmark-unique', enabled: false },
        ],
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Repos: Story = histoire(rendus, 'repos')
