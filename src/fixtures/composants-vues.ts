import type { HeroVue } from '../content/accueil'
import type { PiedVue } from '../content/contact'
import type { SiteVue } from '../content/site'
import type { Locale } from '../lib/localizedPath'

export interface VuesComposants {
  locale: Locale
  site: SiteVue
  hero: HeroVue
  pied: PiedVue
}

const FR: Omit<VuesComposants, 'locale'> = {
  site: {
    nom: 'Léandro Da Silva',
    evitement: 'Aller au contenu',
    navigationPrincipale: 'Navigation principale',
    selecteurLangue: 'Langue',
    navigation: {
      projets: 'Projets',
      parcours: 'Parcours',
      competences: 'Compétences',
      contact: 'Contact',
    },
    menu: { ouvrir: 'Ouvrir le menu', fermer: 'Fermer le menu' },
  },
  hero: {
    badge: 'Disponible pour de nouveaux projets',
    titre: ['Je conçois', 'des interfaces', 'accessibles'],
    sousTitre: 'Designer et développeur : des sites lisibles, rapides et soignés.',
    boutonPrincipal: 'Voir mes projets',
    boutonSecondaire: 'Me contacter',
    visuels: {
      pop: 'Illustration du portfolio dans le Thème Pop',
      terminal: 'Illustration du portfolio dans le Thème Terminal',
      wireframe: 'Illustration du portfolio dans le Thème Wireframe',
    },
  },
  pied: {
    copyright: 'Léandro Da Silva',
    bio: 'Designer et développeur web, attaché à l’accessibilité.',
    colonneSite: 'Le site',
    colonneReseaux: 'Réseaux',
    colonneContact: 'Contact',
    disponibilite: 'Disponible pour de nouveaux projets',
    signature: 'Conçu et développé par Léandro',
    indiceKonami: 'Un secret se cache ici',
  },
}

const EN: Omit<VuesComposants, 'locale'> = {
  site: {
    nom: 'Léandro Da Silva',
    evitement: 'Skip to content',
    navigationPrincipale: 'Main navigation',
    selecteurLangue: 'Language',
    navigation: {
      projets: 'Projects',
      parcours: 'Journey',
      competences: 'Skills',
      contact: 'Contact',
    },
    menu: { ouvrir: 'Open the menu', fermer: 'Close the menu' },
  },
  hero: {
    badge: 'Available for new projects',
    titre: ['I design', 'accessible', 'interfaces'],
    sousTitre: 'Designer and developer: readable, fast and careful sites.',
    boutonPrincipal: 'See my projects',
    boutonSecondaire: 'Contact me',
    visuels: {
      pop: 'Illustration of the portfolio in the Pop Theme',
      terminal: 'Illustration of the portfolio in the Terminal Theme',
      wireframe: 'Illustration of the portfolio in the Wireframe Theme',
    },
  },
  pied: {
    copyright: 'Léandro Da Silva',
    bio: 'Web designer and developer, committed to accessibility.',
    colonneSite: 'The site',
    colonneReseaux: 'Social',
    colonneContact: 'Contact',
    disponibilite: 'Available for new projects',
    signature: 'Designed and built by Léandro',
    indiceKonami: 'A secret hides here',
  },
}

export function vuesComposants(locale: Locale): VuesComposants {
  return { locale, ...(locale === 'fr' ? FR : EN) }
}

export default vuesComposants
