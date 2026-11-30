/** Contact form limits, shared by the form and the API so they always agree. */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { min: 0, max: 160 },
  subject: { min: 0, max: 160 },
  message: { min: 20, max: 5000 },
} as const;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
