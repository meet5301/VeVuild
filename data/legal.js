export const CONTACT_HERO = {
  kicker: "Contact Us",
  title: "Let's build what moves the future.",
  lead:
    "Have a product, problem or technology requirement? Tell us about it.",
};

export const CONTACT_ENQUIRY_OPTIONS = [
  "Custom Software",
  "Web & Mobile",
  "AI & ML",
  "IoT & Mobility",
  "VeVuild Connect Demo",
  "Technology Consulting",
  "Partnership",
  "Careers",
  "Other",
];

export const CONTACT_ASIDE = [
  {
    kicker: "Official Email",
    title: "General & Press",
    description: "For official correspondence with VeVuild Technologies.",
    links: [
      { href: "mailto:[PLACEHOLDER-EMAIL]", label: "[PLACEHOLDER: official email]", external: false },
    ],
  },
  {
    kicker: "Business Enquiries",
    title: "Projects & Enterprise Solutions",
    description:
      "Planning a product build, connected mobility platform or AI system? Available engagement models: project, MVP, dedicated team, product partnership and consulting.",
    links: [
      {
        href: "mailto:[PLACEHOLDER-BUSINESS-EMAIL]",
        label: "[PLACEHOLDER: business enquiries email]",
        external: false,
      },
    ],
    note: "[PLACEHOLDER: official phone / office address]",
  },
  {
    kicker: "Social Links",
    title: "Connect Online",
    links: [
      { href: "[PLACEHOLDER-LINKEDIN]", label: "[PLACEHOLDER: LinkedIn URL]", external: true },
      { href: "[PLACEHOLDER-X-GITHUB]", label: "[PLACEHOLDER: X / GitHub URL]", external: true },
    ],
  },
];

export const PRIVACY_DATA = {
  kicker: "Legal",
  title: "Privacy Policy",
  lead: "Last updated: [PLACEHOLDER: date]",
  ariaLabel: "Privacy policy document",
  sections: [
    {
      id: "sec-1",
      tocLabel: "Information Collected",
      heading: "1. Information Collected",
      body: "[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]",
    },
    {
      id: "sec-2",
      tocLabel: "Use of Information",
      heading: "2. Use of Information",
      body: "[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]",
    },
    {
      id: "sec-3",
      tocLabel: "Data Retention & Security",
      heading: "3. Data Retention & Security",
      body: "[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]",
    },
    {
      id: "sec-4",
      tocLabel: "Your Rights & Contact",
      heading: "4. Your Rights & Contact",
      body: "[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]",
    },
  ],
};

export const TERMS_DATA = {
  kicker: "Legal",
  title: "Terms of Use",
  lead: "Last updated: [PLACEHOLDER: date]",
  ariaLabel: "Terms of use document",
  sections: [
    {
      id: "sec-1",
      tocLabel: "Acceptance of Terms",
      heading: "1. Acceptance of Terms",
      body: "[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]",
    },
    {
      id: "sec-2",
      tocLabel: "Intellectual Property",
      heading: "2. Intellectual Property",
      body: "[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]",
    },
    {
      id: "sec-3",
      tocLabel: "Limitations & Disclaimers",
      heading: "3. Limitations & Disclaimers",
      body: "[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]",
    },
    {
      id: "sec-4",
      tocLabel: "Governing Law & Contact",
      heading: "4. Governing Law & Contact",
      body: "[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]",
    },
  ],
};

export const NOT_FOUND_DATA = {
  code: "404",
  kicker: "Page Not Found",
  title: "This route does not exist.",
  lead: "The page you requested may have moved or is unavailable.",
  primaryAction: { href: "/", label: "Back to Home" },
  secondaryAction: { href: "/contact", label: "Contact Us" },
};
