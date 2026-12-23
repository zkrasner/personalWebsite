export interface RoleProduct {
  name: string;
  description: string;
  slug?: string;
}

export interface RoleBullet {
  text: string;
  products?: RoleProduct[];
}

export interface Role {
  title: string;
  key: string;
  dates: string;
  bullets: RoleBullet[];
}

export interface Job {
  company: string;
  companyKey: string;
  description: string;
  location: string;
  overallDates: string;
  roles: Role[];
}

export interface SkillGroup {
  label: string;
  skills: string[];
}

export interface Interest {
  title: string;
  description: string;
  href?: string;
}

export const summary = {
  name: { first: "Zach", last: "Krasner" },
  tagline: "Engineering leader. Builder of platforms. Reader of sci-fi.",
  bio: "Software engineer and technical leader with 10 years of experience architecting data platforms, backend systems, and AI-powered products. Built and scaled engineering teams, led an M&A process, and shipped products from 0 to 1 that drive measurable business outcomes. Hands-on across the stack, with recent focus on agentic systems and LLM tool use. Driven by curiosity, a deep sense of ownership, and a desire to work alongside sharp people on hard problems.",
  location: "Ipswich, MA",
  links: {
    linkedin: "https://linkedin.com/in/zkrasner",
    github: "https://github.com/zkrasner",
    email: "zkrasner@gmail.com",
    resume: "/Zach-Krasner-Resume.pdf",
    hometown: "https://tinyipswich.live",
  },
};

export const jobs: Job[] = [
  {
    company: "Toast",
    companyKey: "toast",
    description: "Restaurant management and point-of-sale platform",
    location: "Boston, MA",
    overallDates: "Sep 2026 — Present",
    roles: [
      {
        title: "Staff Software Engineer, Care Automation",
        key: "staff",
        dates: "Sep 2026 — Present",
        bullets: [
          {
            text: "Lead technical design and cross-team delivery of customer care automation, coordinating engineers across Salesforce, billing, and API teams.",
          },
          {
            text: "Led delivery of a tool that gives care agents and customers the same billing information, validating the underlying logic against historical data.",
          },
          {
            text: "Designed an event-driven integration that publishes customer account changes from Salesforce to downstream systems, now live in production.",
          },
          {
            text: "Built automated daily reporting that tracks and categorizes failures in an AI-powered customer support experience, helping teams prioritize fixes.",
          },
        ],
      },
    ],
  },
  {
    company: "Gatehouse Racing",
    companyKey: "gatehouse",
    description: "Software for thoroughbred racing stables and their investors",
    location: "Remote",
    overallDates: "Apr 2026 — Present",
    roles: [
      {
        title: "Founder & CTO",
        key: "founder",
        dates: "Apr 2026 — Present",
        bullets: [
          {
            text: "Co-founded the company and built its product as sole engineer: a multi-tenant investor portal that gives racing syndicate owners race results, entries, financials, photos and documents for their horses.",
          },
          {
            text: "Built it on React, TypeScript and Supabase on GCP Cloud Run via Terraform, with race-day email, text and push notifications, invoice reading, QuickBooks integration, an iOS app and an AI connector that lets stable admins load horses and records by conversation.",
          },
          {
            text: "Took the product from a single stable's portal to software sold to other stables.",
          },
        ],
      },
    ],
  },
  {
    company: "Grassroots Analytics",
    companyKey: "grassroots",
    description:
      "Data analytics platform for political campaigns and nonprofits",
    location: "Washington, DC",
    overallDates: "Jan 2021 — Jun 2026",
    roles: [
      {
        title: "Chief Technology Officer",
        key: "cto",
        dates: "Aug 2022 — Jun 2026",
        bullets: [
          {
            text: "Grew engineering team from 0 to 14 and drove company revenue from $5M to $30M+ ARR by removing the technical bottlenecks constraining sales and delivery capacity.",
          },
          {
            text: "Architected and led development of a full-stack donor data platform spanning multiple systems and 40M+ donor profiles:",
            products: [
              {
                name: "Moosehead",
                slug: "moosehead",
                description:
                  "Internal analyst querying platform reducing data retrieval from 15+ minutes to under 30 seconds, with improved security, repeatability, and result quality.",
              },
              {
                name: "Algo",
                slug: "algo",
                description:
                  "Processes hundreds of millions of donation records applying regression analysis to generate hundreds of unique datapoints and categorizations per donor profile.",
              },
              {
                name: "Click Collective",
                description:
                  "Ingests and processes billions of email exhaust events across hundreds of clients to predict future donor interactions.",
              },
              {
                name: "Apical",
                description:
                  "SaaS platform unifying fragmented campaign and nonprofit data toolsets and overlaying proprietary analytics.",
              },
            ],
          },
          {
            text: "Led technical due diligence and integration feasibility assessment for the acquisition of Quiller, an AI-powered fundraising platform; participated in strategic business decisions throughout the deal process.",
            products: [
              {
                name: "Quiller",
                description:
                  "AI SaaS platform enabling mission-driven organizations to responsibly create high-impact content. Acquired in late 2025.",
              },
            ],
          },
          {
            text: "Established a culture of engineering excellence by implementing robust testing and CI/CD pipelines, rolling out AI-assisted development tooling (Copilot → Claude Code) across engineers and analysts, and achieving SOC 2 Type 1 certification.",
          },
        ],
      },
      {
        title: "Board Member & Technical Advisor",
        key: "board",
        dates: "Jan 2021 — Jan 2023",
        bullets: [
          {
            text: "Advised the executive team on technical strategy and infrastructure roadmap, and upskilled the data science team, before transitioning to the CTO role full-time.",
          },
        ],
      },
    ],
  },
  {
    company: "Bridgewater Associates",
    companyKey: "bridgewater",
    description: "World's largest hedge fund · $150B+ AUM during my tenure",
    location: "New York, NY",
    overallDates: "Sep 2016 — Aug 2022",
    roles: [
      {
        title: "Senior Software Developer",
        key: "senior",
        dates: "Sep 2020 — Aug 2022",
        bullets: [
          {
            text: "Partnered with quantitative analysts to implement 10-year tactical and long-term assumption sets into the portfolio construction platform, translating complex Excel-based financial models into production Scala code.",
          },
          {
            text: "Led extraction of a monolithic permission system into a unified Kafka/Flink microservice, consolidating access control across multiple related client-facing platforms.",
          },
          {
            text: "Built and maintained a real-time portfolio construction platform used by client managers globally, instrumental in securing billions in AUM from institutional investors including endowments, pensions, and sovereign wealth funds.",
          },
        ],
      },
      {
        title: "Software Developer",
        key: "mid",
        dates: "Sep 2018 — Sep 2020",
        bullets: [
          {
            text: "Built CI/CD infrastructure for a team of ~15 engineers using Jenkins, implementing automated unit, end-to-end, load and performance test pipelines with results reported back to Bitbucket.",
          },
          {
            text: "Worked with the infrastructure team to enable ephemeral cloud workspaces for QA, dramatically reducing environment setup friction and accelerating release cycles.",
          },
        ],
      },
      {
        title: "Technology Associate",
        key: "associate",
        dates: "Sep 2016 — Sep 2018",
        bullets: [
          {
            text: "Joined at the inception of the Portfolio Construction platform within the Client Service department, contributing to the foundational build designed to replace hundreds of hours of bespoke analyst modeling with real-time portfolio construction in live client meetings.",
          },
        ],
      },
    ],
  },
  {
    company: "Epic Systems",
    companyKey: "epic",
    description: "Largest electronic health records platform nationwide",
    location: "Madison, WI",
    overallDates: "May 2015 — Aug 2015",
    roles: [
      {
        title: "Software Development Intern",
        key: "intern",
        dates: "May 2015 — Aug 2015",
        bullets: [
          {
            text: "Built a thin-client visualization tool for tracking annual flu rates and variants across a user's hospital and surrounding facilities, implementing custom SVG charts from scratch.",
          },
        ],
      },
    ],
  },
];

export const education = {
  school: "University of Pennsylvania",
  location: "Philadelphia, PA",
  degree: "B.S. in Engineering · Computer and Information Sciences",
  years: "Aug 2012 — May 2016",
  activities: [
    "Theta Tau Engineering Fraternity · Treasurer",
    "Kappa Sigma Fraternity · Philanthropy Chair",
    "American Institute of Chemical Engineers",
    "Engineers Without Borders",
  ],
};

export const skillGroups: SkillGroup[] = [
  {
    label: "Leadership",
    skills: ["Team Building", "Technical Strategy", "Founding Engineer 0-to-1"],
  },
  {
    label: "Languages & Frameworks",
    skills: [
      "Python",
      "Django",
      "FastAPI",
      "SQL",
      "Scala",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Vue",
    ],
  },
  {
    label: "AI & LLMs",
    skills: [
      "Claude Code",
      "Copilot",
      "Anthropic API",
      "Azure OpenAI Service",
      "LLM Tool Use",
      "Agentic Systems",
    ],
  },
  {
    label: "Infrastructure & Cloud",
    skills: ["GCP", "AWS", "Airflow", "Terraform", "Jenkins", "Docker"],
  },
  {
    label: "Data & Databases",
    skills: [
      "BigQuery",
      "Cloud Storage",
      "PostgreSQL",
      "Data Ingestion Pipelines",
      "ETL",
    ],
  },
];

export const interests: Interest[] = [
  {
    title: "Fatherhood",
    description:
      "Navigating the chaos and joy of first-time parenthood with my son Graham, born in 2025.",
  },
  {
    title: "Travel",
    description:
      "The year of travel leading up to our wedding. 37 states and 13 national parks.",
    href: "/roadtrip",
  },
  {
    title: "Hiking",
    description:
      "Grew up in the mountains of Vermont and always looking for new mountains to climb.",
  },
  {
    title: "Reading",
    description:
      "Lifelong sci-fi and fantasy reader, from the classics (Dune, Foundation, Hyperion) to modern series (Red Rising, The Cosmere, Dungeon Crawler Carl).",
    href: "/bookshelf",
  },
];
