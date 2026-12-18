import { expect, within } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook/preact-vite'
import type { Locale } from '../lib/localizedPath'
import { texte } from '../fixtures/ui-strings'
import { StatusMessage } from './StatusMessage'

const meta = {
  title: 'Islands/StatusMessage',
  component: StatusMessage,
} satisfies Meta<typeof StatusMessage>

export default meta
type Story = StoryObj<typeof meta>

type Contexte = { canvasElement: HTMLElement }

const succes =
  (locale: Locale) =>
  async ({ canvasElement }: Contexte) => {
    const message = within(canvasElement).getByRole('status')
    await expect(message).toHaveTextContent(texte(locale, 'formSucces'))
    await expect(within(canvasElement).queryByRole('alert')).toBeNull()
  }

const erreur =
  (locale: Locale) =>
  async ({ canvasElement }: Contexte) => {
    const message = within(canvasElement).getByRole('alert')
    await expect(message).toHaveTextContent(texte(locale, 'formErreurEnvoi'))
    await expect(within(canvasElement).queryByRole('status')).toBeNull()
  }

export const SuccesFr: Story = {
  args: { kind: 'success', children: texte('fr', 'formSucces') },
  play: succes('fr'),
}
export const ErreurFr: Story = {
  args: { kind: 'error', children: texte('fr', 'formErreurEnvoi') },
  play: erreur('fr'),
}
export const SuccesEn: Story = {
  args: { kind: 'success', children: texte('en', 'formSucces') },
  globals: { locale: 'en' },
  play: succes('en'),
}
export const ErreurEn: Story = {
  args: { kind: 'error', children: texte('en', 'formErreurEnvoi') },
  globals: { locale: 'en' },
  play: erreur('en'),
}
