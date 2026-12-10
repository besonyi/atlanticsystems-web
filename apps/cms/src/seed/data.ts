// Only facts from atlantic-systems-website-brief.md. English only: the other languages
// are filled in by the translations, and stay unpublished until then (ADR 0002).

export const serviceAreas = [
  {
    slug: 'cybersecurity',
    title: 'Cybersecurity',
    order: 1,
    summary:
      'We test your defences the way an attacker would, monitor your systems, and help you respond when an incident happens.',
  },
  {
    slug: 'software-engineering',
    title: 'Software Engineering',
    order: 2,
    summary:
      'We build critical systems for clients, engineer cloud platforms, work with data and AI, and modernise old systems.',
  },
  {
    slug: 'government-defence',
    title: 'Government & Defence',
    order: 3,
    summary: 'Security and engineering for government and defence, with critical infrastructure and energy beside them.',
  },
] as const

export const services = [
  { area: 'cybersecurity', slug: 'security-operations-monitoring', title: 'Security operations & monitoring' },
  { area: 'cybersecurity', slug: 'penetration-testing-red-team', title: 'Penetration testing & red team' },
  { area: 'cybersecurity', slug: 'compliance', title: 'Compliance' },
  { area: 'cybersecurity', slug: 'incident-response', title: 'Incident response' },
  { area: 'cybersecurity', slug: 'cloud-security', title: 'Cloud security' },
  { area: 'cybersecurity', slug: 'industrial-systems-security', title: 'Industrial systems security' },
  { area: 'software-engineering', slug: 'critical-systems', title: 'Critical systems' },
  { area: 'software-engineering', slug: 'cloud-platform-engineering', title: 'Cloud & platform engineering' },
  { area: 'software-engineering', slug: 'data-ai', title: 'Data & AI' },
  { area: 'software-engineering', slug: 'legacy-modernisation', title: 'Legacy modernisation' },
  { area: 'government-defence', slug: 'critical-infrastructure-energy', title: 'Critical infrastructure & energy' },
] as const

export const industries = [
  { slug: 'government-defence', title: 'Government & Defence', relatedServiceArea: 'government-defence' },
  { slug: 'critical-infrastructure-energy', title: 'Critical Infrastructure & Energy' },
  { slug: 'financial-services', title: 'Financial Services' },
  { slug: 'healthcare', title: 'Healthcare' },
  { slug: 'technology-software', title: 'Technology & Software' },
] as const

export const products = [
  {
    slug: 'iris-defence',
    title: 'Iris Defence',
    summary: 'Cyber attack simulation and security posture assessment.',
  },
] as const

export const leaders = [
  { slug: 'adrian-manole', name: 'Adrian Manole' },
  { slug: 'stefan-bistritchi', name: 'Ștefan Bîstrițchi' },
  { slug: 'catalin-moraru', name: 'Catalin Moraru' },
] as const

// Listed side by side: equal order, neither is the head office. City and country
// names are proper names, so they are given in every language.
export const offices = [
  {
    slug: 'chisinau',
    names: {
      en: { city: 'Chișinău', country: 'Republic of Moldova' },
      ro: { city: 'Chișinău', country: 'Republica Moldova' },
      ru: { city: 'Кишинёв', country: 'Республика Молдова' },
      fr: { city: 'Chișinău', country: 'République de Moldavie' },
    },
  },
  {
    slug: 'bucharest',
    names: {
      en: { city: 'Bucharest', country: 'Romania' },
      ro: { city: 'București', country: 'România' },
      ru: { city: 'Бухарест', country: 'Румыния' },
      fr: { city: 'Bucarest', country: 'Roumanie' },
    },
  },
] as const

// Drafts: the details come from Adrian.
export const openRoles = [
  { slug: 'security-engineer-pentester', title: 'Security engineer / pentester' },
  { slug: 'soc-analyst', title: 'SOC analyst' },
  { slug: 'full-stack-backend-engineer', title: 'Full-stack / backend engineer' },
  { slug: 'sales-business-development', title: 'Sales / business development' },
] as const

// Drafts: titles only, the texts are still to be written.
export const legalPages = [
  { slug: 'privacy', title: 'Privacy' },
  { slug: 'terms', title: 'Terms' },
  { slug: 'responsible-disclosure', title: 'Responsible Disclosure' },
] as const
