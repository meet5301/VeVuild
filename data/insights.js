export const INSIGHTS_HERO = {
  kicker: "Blog / Insights",
  title: "Engineering notes, AI perspectives, and company updates.",
  lead:
    "Practical writing on AI systems, custom software architecture, and operational automation. Published articles require Founder approval.",
};

export const INSIGHT_ARTICLES = [
  {
    id: "draft-ai-automation-readiness",
    status: "Draft",
    category: "AI & Automation",
    date: "[PLACEHOLDER: Publish Date]",
    readTime: "Draft Preview",
    title: "[Draft] Preparing Enterprise Workflows for Reliable AI Automation",
    summary:
      "[PLACEHOLDER: Draft summary — awaiting Founder-approved editorial copy on designing deterministic AI workflows.]",
    sections: [
      {
        heading: "Draft Overview",
        paragraphs: [
          "[PLACEHOLDER: Draft article body to be supplied and approved by the Founder before publication. This template demonstrates how Founder-approved technology articles will render.]",
          "When automating operational processes, clear boundaries between deterministic rules, system integrations, and model-assisted decisions keep production workflows auditable.",
        ],
      },
      {
        heading: "Key Architecture Considerations",
        paragraphs: [
          "[PLACEHOLDER: Expand with approved VeVuild engineering principles, architecture guidelines, and practical rollout lessons.]",
        ],
      },
    ],
  },
  {
    id: "draft-custom-software-vs-off-the-shelf",
    status: "Draft",
    category: "Software Engineering",
    date: "[PLACEHOLDER: Publish Date]",
    readTime: "Draft Preview",
    title: "[Draft] Custom Software vs. Off-the-Shelf Tools for Scaling Businesses",
    summary:
      "[PLACEHOLDER: Draft summary — awaiting Founder-approved article comparing bespoke engineering and standard SaaS tooling.]",
    sections: [
      {
        heading: "Draft Overview",
        paragraphs: [
          "[PLACEHOLDER: Draft article body to be supplied and approved by the Founder before publication.]",
          "Growing organizations often outgrow patchwork integrations when core workflows differentiate how they serve customers.",
        ],
      },
      {
        heading: "Integration Strategy",
        paragraphs: [
          "[PLACEHOLDER: Add Founder-approved guidance on API-first design and incremental modernization.]",
        ],
      },
    ],
  },
  {
    id: "draft-vevuild-company-update",
    status: "Draft",
    category: "Company Updates",
    date: "[PLACEHOLDER: Publish Date]",
    readTime: "Draft Preview",
    title: "[Draft] VeVuild Technologies: Building Intelligent Systems for What’s Next",
    summary:
      "[PLACEHOLDER: Draft summary — awaiting Founder-approved company announcement and engineering roadmap update.]",
    sections: [
      {
        heading: "Draft Overview",
        paragraphs: [
          "[PLACEHOLDER: Draft company update to be supplied and approved by the Founder before publication.]",
          "VeVuild Technologies focuses on intelligent software, AI automation, and scalable cloud engineering for global businesses.",
        ],
      },
    ],
  },
];

export const INSIGHTS_INDEX = {
  kicker: "Editorial Index",
  title: "Draft articles & updates.",
  placeholderNote:
    "[PLACEHOLDER: All 3 entries above are marked Draft in site.js (INSIGHT_ARTICLES) until supplied and approved by the Founder.]",
};

export const INSIGHTS_CTA = {
  id: "insights-cta",
  kicker: "Stay Connected",
  title: "Have a technical topic or partnership enquiry?",
  description:
    "Reach out to our team directly for architectural discussions or press enquiries.",
  action: { href: "/contact", label: "Start a Conversation" },
};

export const ARTICLE_CTA = {
  id: "art-cta",
  kicker: "Next Step",
  title: "Interested in applying these ideas?",
  description:
    "Talk to VeVuild Technologies about your software, AI, or automation goals.",
  action: { href: "/contact", label: "Start a Conversation" },
};
