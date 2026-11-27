/**
 * ALL website copy lives here, so you can edit text without touching page code.
 * The structure mirrors the Smart+ sample site (hero → statement → 3-step plan → membership pillars →
 * "why be part of" → portal teaser → footer) but the wording is Solara Global's own.
 *
 * ⚠️  Replace everything marked PLACEHOLDER with the client's real information before going live.
 */

export const site = {
  name: 'Solara Global',
  tagline: 'Invest with clarity. Grow with the world.',
  description:
    'Solara Global is an international investment project with a transparent, secure investor experience: invest online, then follow every milestone in your private portal.',

  // PLACEHOLDER contact details
  contact: {
    email: 'contact@example.com',
    phone: '+1 (555) 010-0100',
    whatsapp: '+1 (555) 010-0100',
    address: '123 Example Street, Suite 100, Your City, Country',
  },

  // PLACEHOLDER social links (set a real URL to show the icon, or remove the entry)
  social: {
    facebook: '#',
    instagram: '#',
    linkedin: '#',
    youtube: '#',
  },
};

/** Top navigation (matches the "Public Website" box in the flow diagram) */
export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About the Project', href: '/about' },
  { label: 'Investment Overview', href: '/investment' },
  { label: 'Team', href: '/team' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

export const hero = {
  eyebrow: 'Solara Global',
  title: 'Invest with',
  accent: 'confidence',
  subtitle:
    'Join investors who follow every milestone, report and payment in one secure place. Invest online in minutes and track everything in your private portal.',
  image: '/hero/team.jpg', // replace this file (or change the path) to use another photo
};

/** Centered statement under the hero (like "We are a global Financial Transformation Company…") */
export const statement = {
  before: 'We are a ',
  highlight: 'global investment project',
  after:
    ' built on transparent reporting, secure payments and long-term growth, giving every investor a clear view of where their capital works.',
};

/** The three-step plan (like "Learn · Grow · Diversify") */
export const plan = {
  title: 'Your Investment Journey',
  intro: 'It consists of three simple steps designed to give you confidence from the first payment to every future update.',
  steps: [
    {
      title: 'Invest securely',
      text: 'Choose your amount, confirm the legal terms and pay by card or bank transfer (ACH) through Stripe. No paperwork, no waiting.',
    },
    {
      title: 'Follow your investment',
      text: 'Your private investor portal is created automatically after payment, with your summary, payment history and signed agreement.',
    },
    {
      title: 'Stay informed as it grows',
      text: 'Receive private project updates, quarterly reports and documents directly in your portal, as soon as they are published.',
    },
  ],
};

/** Dark section with three expandable pillars (like Smart+ Academy / Key / Innovator) */
export const pillars = {
  title: 'Start your investment with Solara Global',
  highlight: 'Solara Global',
  items: [
    {
      name: 'Portal',
      tag: 'TRACK',
      line: 'Your investment, always in view',
      color: 'text-emerald-400',
      ring: 'border-emerald-400 text-emerald-400',
      detail:
        'A private dashboard with your investment summary, payment history and account details, available on web, iOS and Android.',
    },
    {
      name: 'Reports',
      tag: 'UNDERSTAND',
      line: 'Regular, clear reporting',
      color: 'text-gold-400',
      ring: 'border-gold-400 text-gold-400',
      detail: 'Quarterly reports and private project updates published by the team, so you always know how the project is progressing.',
    },
    {
      name: 'Vault',
      tag: 'PROTECT',
      line: 'Documents stored securely',
      color: 'text-sky-300',
      ring: 'border-sky-300 text-sky-300',
      detail:
        'Your signed agreements and investor documents are stored privately and are only ever visible to you and the Solara Global team.',
    },
  ],
};

/** "Why be part of …?" */
export const why = {
  title: 'Why invest with Solara Global?',
  subtitle: 'Your capital, our commitment.',
  items: [
    { title: 'International presence', text: 'A project with a global outlook and an international investor community.' },
    { title: 'Transparent reporting', text: 'Quarterly reports and private updates, so nothing is hidden from view.' },
    { title: 'Secure payments', text: 'Payments are processed by Stripe. We never store your card or bank details.' },
    { title: 'Private investor portal', text: 'Your own account, created automatically, available on web and mobile.' },
    { title: 'Signed agreements, stored safely', text: 'Every investment generates a signed agreement kept in your personal document vault.' },
    { title: 'Dedicated support', text: 'Questions about your investment? Our team is one message away.' },
  ],
};

/** Teaser for the private portal (replaces the Smart+ blog block; we do not invent news) */
export const portalTeaser = {
  title: 'Inside the investor portal',
  subtitle: 'What every investor gets access to after investing.',
  items: [
    { title: 'Project updates', text: 'Private news and milestones from the project team.' },
    { title: 'Quarterly reports', text: 'Download every report in one place.' },
    { title: 'Document center', text: 'Agreements, statements and shared documents.' },
  ],
};

export const about = {
  title: 'About the project',
  lead: 'Solara Global is an international investment project created to give investors a clear, secure and transparent way to participate. (PLACEHOLDER: replace with the client’s project description.)',
  sections: [
    {
      title: 'Our mission',
      text: 'To create long-term value for our investors by running a well-governed project and communicating openly about progress, results and risks. (PLACEHOLDER)',
    },
    {
      title: 'The project',
      text: 'Describe the project here: what it is, where it operates, what the investor funds are used for and the timeline. Keep it factual and avoid guaranteeing returns. (PLACEHOLDER)',
    },
    {
      title: 'How we work',
      text: 'Investors receive regular reports, private updates and direct access to their documents. Every investment is covered by a signed agreement stored in the investor’s portal. (PLACEHOLDER)',
    },
  ],
  values: [
    { title: 'Transparency', text: 'Clear reporting and honest communication.' },
    { title: 'Integrity', text: 'We do what we say, and document it.' },
    { title: 'Long-term thinking', text: 'Decisions made for lasting value.' },
    { title: 'Global outlook', text: 'An international team and investor base.' },
  ],
};

/** Key terms table on the Investment Overview page. The minimum investment is read live from the API. */
export const overview = {
  title: 'Investment overview',
  lead: 'Everything you need to know before you invest. (PLACEHOLDER terms: confirm each line with the client.)',
  terms: [
    { label: 'Payment methods', value: 'Debit / credit card and bank transfer (ACH), processed securely by Stripe' },
    { label: 'Currency', value: 'US dollars (USD)' },
    { label: 'Reporting', value: 'Quarterly reports plus private project updates' },
    { label: 'Investor access', value: 'Private portal created automatically after your payment is confirmed' },
    { label: 'Agreement', value: 'Electronically signed at checkout and stored in your portal' },
    { label: 'Support', value: 'Direct contact with the Solara Global team' },
  ],
  steps: [
    'Choose your investment amount',
    'Enter your investor details',
    'Review and accept the legal confirmations',
    'Pay securely with Stripe (card or ACH)',
    'Receive your portal access by email',
  ],
  riskNote:
    'Investing involves risk, including the possible loss of capital. Past performance is not a guarantee of future results. Please read the Risk Disclosure before investing.',
};

/** PLACEHOLDER team members */
export const team = [
  { name: 'Executive Name', role: 'Chief Executive Officer', bio: 'Short biography goes here. Replace with the real leadership team.' },
  { name: 'Executive Name', role: 'Chief Financial Officer', bio: 'Short biography goes here. Replace with the real leadership team.' },
  { name: 'Executive Name', role: 'Head of Operations', bio: 'Short biography goes here. Replace with the real leadership team.' },
  { name: 'Executive Name', role: 'Investor Relations', bio: 'Short biography goes here. Replace with the real leadership team.' },
];

export const faqs = [
  {
    q: 'How do I invest?',
    a: 'Click “Invest Now”, choose your amount, fill in your details, accept the legal confirmations and pay securely through Stripe. The whole process takes only a few minutes.',
  },
  {
    q: 'Which payment methods can I use?',
    a: 'You can pay by debit or credit card, or by bank transfer (ACH). Bank transfers can take a few business days to clear; you are notified as soon as the payment is confirmed.',
  },
  {
    q: 'When do I get access to the investor portal?',
    a: 'Immediately after your payment is confirmed, your account is created automatically and we email you a secure link to set your password.',
  },
  {
    q: 'Where can I find my agreement and documents?',
    a: 'In your portal: signed agreements are stored under “Signed Agreements” and other files under “Document Center”.',
  },
  {
    q: 'How often will I receive updates?',
    a: 'Private project updates are posted as they happen and quarterly reports are published each quarter. You will find them all in the portal.',
  },
  {
    q: 'Is my information secure?',
    a: 'Payments are handled by Stripe and we never see or store your card or bank details. Portal access is protected by your password, and documents are only visible to you.',
  },
  {
    q: 'Can I invest more than once?',
    a: 'Yes. Use the same email address and the new investment is added to your existing portal account.',
  },
  {
    q: 'What is the minimum investment?',
    a: 'The minimum amount is shown on the Investment Overview page and in the checkout.',
  },
];

export const legalPages: Record<string, { title: string; body: string[] }> = {
  terms: {
    title: 'Terms of Investment',
    body: [
      'TEMPLATE: replace this text with the terms approved by the Company’s legal counsel.',
      'By investing you confirm that you have read and agree to these terms, that you are legally able to enter into this agreement, and that the information you provide is accurate and complete.',
      'Describe here: the nature of the investment, how funds are used, investor rights, reporting commitments, fees (if any), transfer and exit conditions, governing law and dispute resolution.',
    ],
  },
  risk: {
    title: 'Risk Disclosure',
    body: [
      'TEMPLATE: replace this text with the risk disclosure approved by the Company’s legal counsel.',
      'Investing involves risk, including the possible loss of some or all of the capital invested. Returns are not guaranteed and past performance is not a reliable indicator of future results.',
      'List the specific risks of the project here: market, operational, regulatory, liquidity and currency risks.',
    ],
  },
  privacy: {
    title: 'Privacy Notice',
    body: [
      'TEMPLATE: replace this text with the privacy notice approved by the Company’s legal counsel.',
      'We collect the personal information you give us when you invest or contact us (name, email, phone, address) to process your investment, create your portal account, meet legal obligations and communicate with you.',
      'Payments are processed by Stripe; we do not store card or bank account numbers. You can contact us to access, correct or delete your personal data.',
    ],
  },
};
