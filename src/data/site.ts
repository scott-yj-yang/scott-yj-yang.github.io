/** Site-wide facts: edit here and the header, footer and home page follow. */
export const site = {
  name: "Yuanjia (Scott) Yang",
  /**
   * The name again, cut into its pinyin syllables. The home page sets each
   * syllable's character centred underneath it: 源 under Yuan, 嘉 under jia,
   * 杨 under Yang. The texts must join up to `name` exactly.
   */
  nameParts: [
    { text: "Yuan", hanzi: "源" },
    { text: "jia", hanzi: "嘉" },
    { text: " (Scott) " },
    { text: "Yang", hanzi: "杨" },
  ] as { text: string; hanzi?: string }[],
  /** The Chinese name as written, read aloud by screen readers. */
  nameZh: "杨源嘉",
  shortName: "Scott Yang",
  description:
    "Virtual neuroscience: building virtual animals to study how the brain controls the body. PhD student in Neurosciences at UC San Diego.",
  /** Who and where, as the footer gives it. */
  affiliation: [
    "PhD student, Neurosciences",
    "University of California San Diego",
    "Talmo Lab, Salk Institute for Biological Studies",
  ],
  /** Shown as plain text, written out so scrapers do not harvest it. */
  email: "yuy004 [at] health [dot] ucsd [dot] edu",
  funding: "Research supported by NIH BRAIN U01 (1U01NS136507)",
  nav: [
    { label: "Research", href: "/research" },
    { label: "Photography", href: "/#photography" },
    { label: "Side Projects", href: "/projects" },
    { label: "Writing", href: "/writing" },
    { label: "CV", href: "/cv" },
  ],
  links: [
    { label: "GitHub", href: "https://github.com/scott-yj-yang" },
    { label: "Google Scholar", href: "https://scholar.google.com/citations?user=bjZuYAwAAAAJ" },
    { label: "ORCID", href: "https://orcid.org/0009-0005-4300-8453" },
    { label: "LinkedIn", href: "https://linkedin.com/in/scott-yang-aa03731b9" },
  ],
};

/**
 * Interactive course demos. They are full pages of their own (not content
 * entries), so the Side Projects page lists them from here.
 */
export const demos = [
  {
    title: "The Eigenvalue Value (in Neuroscience)",
    blurb: "Drag-and-explore companion to Christodoulou & Vogels (2022).",
    course: "UCSD NEU 200C",
    href: "/eigenvalue-companion",
  },
  {
    title: "Balanced Amplification",
    blurb: "Interactive walkthrough of the linear theory in Murphy & Miller (2009).",
    course: "UCSD NEU 200C",
    href: "/research/balanced-amplification",
  },
];
