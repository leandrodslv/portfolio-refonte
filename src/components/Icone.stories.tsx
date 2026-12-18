import type { Meta, StoryObj } from '@storybook/preact-vite'
import { histoire } from './ui/stories-kit'
import rendus from './Icone.astro?vues'

const meta = { title: 'Composants/Icone' } satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const ArrowUpRight: Story = histoire(rendus, 'arrow-up-right')
export const CodeXml: Story = histoire(rendus, 'code-xml')
export const GraduationCap: Story = histoire(rendus, 'graduation-cap')
export const GripHorizontal: Story = histoire(rendus, 'grip-horizontal')
export const LayoutTemplate: Story = histoire(rendus, 'layout-template')
export const MapPin: Story = histoire(rendus, 'map-pin')
export const PenTool: Story = histoire(rendus, 'pen-tool')
export const Send: Story = histoire(rendus, 'send')
export const Sparkles: Story = histoire(rendus, 'sparkles')
export const Clapperboard: Story = histoire(rendus, 'clapperboard')
export const TailleSm: Story = histoire(rendus, 'taille-sm')
export const TailleMd: Story = histoire(rendus, 'taille-md')
export const TailleLg: Story = histoire(rendus, 'taille-lg')
export const TailleWatermark: Story = histoire(rendus, 'taille-watermark')
