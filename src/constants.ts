export const MOCK_BVN = '22481903751';

const WHATSAPP_SUPPORT_NUMBER = '2348088466993';

export const WHATSAPP_SUPPORT_URL_BVN =
  'https://wa.me/' +
  WHATSAPP_SUPPORT_NUMBER +
  '?text=' +
  encodeURIComponent(
    'Hi, my BVN is already linked to another account and I need help.'
  );

export const WHATSAPP_SUPPORT_URL_FACE =
  'https://wa.me/' +
  WHATSAPP_SUPPORT_NUMBER +
  '?text=' +
  encodeURIComponent(
    'Hi, my face verification failed twice during onboarding and I need help.'
  );
