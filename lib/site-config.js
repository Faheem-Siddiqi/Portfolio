import pricing from '../data/pricing.json' with { type: 'json' };
import faqs from '../data/faqs.json' with { type: 'json' };
export function getSiteConfig() {
  return {
    brand: 'Shafaq Iqbal',
    displayName: 'Shafaq Iqbal | Psychologist',
    email: process.env.CONTACT_EMAIL || 'shafaq97@gmail.com',
    phone: process.env.CONTACT_PHONE || '+92 333 6120008',
    whatsapp: process.env.WHATSAPP_NUMBER || '923336120008',
    address: process.env.PRACTICE_ADDRESS || 'Shaheen Health Plus Basement of Mega Medical Complex Opposite to PAF selection center Saddar Rawalpindi',
    hours: process.env.PRACTICE_HOURS || 'Monday to Friday, 08:00 to 19:00',
    pricing,
    faqs,
  };
}
