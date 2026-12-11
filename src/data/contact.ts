import type { ContactData } from '../types/portfolio';

/**
 * CENTRALIZED CONTACT INFORMATION — Sourced directly from Hedi_Choukeni_CV.pdf
 * Social links remain inactive (url: null) until real profile URLs are added.
 */
export const CONTACT_DATA: ContactData = {
  emails: ['xavirhedi1@gmail.com', 'hedichoukeni@gmail.com'],
  phones: ['+216 24 870 092', '+216 24 154 746'],
  location: 'Ezzahra, Tunisia',
  availability:
    'Eager to apply technical skills in a professional setting and contribute to innovative, real-world projects.',
  socials: [
    {
      label: 'GitHub',
      handle: 'Add your GitHub profile URL in src/data/contact.ts',
      url: null,
      platform: 'github',
    },
    {
      label: 'LinkedIn',
      handle: 'Add your LinkedIn profile URL in src/data/contact.ts',
      url: null,
      platform: 'linkedin',
    },
    {
      label: 'Other Portfolio / Social',
      handle: 'Optional social link slot in src/data/contact.ts',
      url: null,
      platform: 'website',
    },
  ],
};
