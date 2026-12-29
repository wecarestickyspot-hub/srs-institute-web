export interface CareerGuide {
  slug: string;
  title: string;
  summary: string;
  readTime: string;
  publishedDate: string;
  category: string;
  relatedCourses: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export const careerGuides: CareerGuide[] = [
  {
    slug: "best-computer-courses-after-12th-in-sikar",
    title: "Best Computer Courses After 12th in Sikar (Practical Guide)",
    summary:
      "Confused after 12th Arts, Commerce, or Science? Compare practical skill-based computer courses that actually help you build a portfolio and get job-ready.",
    readTime: "4 min read",
    publishedDate: "2026-12-29",
    category: "Career Guidance",
    relatedCourses: [
      "data-analytics",
      "ai-powered-development-automation",
      "graphic-design",
      "tally-erp-gst",
    ],
    sections: [
      {
        heading: "Start With Skills That Match Your Stream",
        paragraphs: [
          "You do not need a computer science degree to build a strong IT or digital career after 12th. What matters most is hands-on practice with real tools and projects you can show to employers or clients.",
        ],
        bullets: [
          "Commerce students: Tally ERP with GST, Advanced Excel, or Data Analytics.",
          "Science & Math students: Python Programming, Data Science, or Full Stack Web Development.",
          "Creative & Arts students: Graphic Designing (Photoshop, CorelDRAW), Video Editing, or UI/UX Design.",
          "Any stream looking for fast practical workflows: AI-Powered Development & Automation or Digital Marketing.",
        ],
      },
      {
        heading: "Short-Term vs Career-Track Training",
        paragraphs: [
          "If you want to start quickly alongside college, begin with a 2–3 month practical foundation such as Advanced Excel, Python basics, or Graphic Design. Once you enjoy a direction, step up to a deeper portfolio track like Data Analytics, Full Stack Development, or UI/UX.",
        ],
      },
      {
        heading: "How to Choose the Right Institute in Sikar",
        paragraphs: [
          "Always attend a live lab session before enrolling. Check whether every student gets an individual computer, whether assignments are reviewed practically, and whether the curriculum covers tools used today rather than outdated notes.",
        ],
      },
    ],
  },
  {
    slug: "data-analytics-vs-web-development",
    title: "Data Analytics vs Web Development: Which Career Path Fits You?",
    summary:
      "A clear, honest comparison of daily work, tools, learning curve, and beginner suitability between Data Analytics and Web Development.",
    readTime: "4 min read",
    publishedDate: "2026-12-29",
    category: "Comparison",
    relatedCourses: ["data-analytics", "web-development", "python-programming"],
    sections: [
      {
        heading: "What You Actually Do Every Day",
        paragraphs: [
          "Data Analytics is about turning messy spreadsheets and databases into clear business answers — using Excel, SQL, Power BI dashboards, and Python.",
          "Web Development is about building websites and web applications people use every day — designing layouts with HTML/CSS, adding logic with JavaScript/React, and connecting backends and databases.",
        ],
      },
      {
        heading: "Tools Comparison",
        paragraphs: [
          "Both paths have strong beginner demand, so pick the one whose daily tools feel more natural to you.",
        ],
        bullets: [
          "Data Analytics: Advanced Excel, SQL, Power BI, Python (NumPy, Pandas), Data Storytelling.",
          "Web Development: HTML, CSS, JavaScript, React / Next.js, Node.js, Databases & Deployment.",
        ],
      },
      {
        heading: "Which One Is Easier to Start?",
        paragraphs: [
          "If you enjoy numbers, charts, reports, and business logic, Data Analytics feels faster to pick up because Excel and Power BI give visual results early. If you love building interactive screens, apps, and websites from scratch, Web Development is a great fit.",
        ],
      },
    ],
  },
  {
    slug: "ai-tools-and-automation-course-sikar",
    title: "Why Learning AI Tools & Automation Matters for Every Student",
    summary:
      "From Claude and ChatGPT to OpenAI Codex, Antigravity, and n8n workflows — how practical AI skills help students work smarter and build real apps faster.",
    readTime: "3 min read",
    publishedDate: "2026-12-29",
    category: "AI & Future Skills",
    relatedCourses: [
      "ai-powered-development-automation",
      "python-programming",
      "digital-marketing",
    ],
    sections: [
      {
        heading: "AI Is Now a Practical Workplace Tool",
        paragraphs: [
          "Using AI well is no longer just typing random questions into a chatbot. Companies and freelance clients value people who can structure prompts, automate repetitive workflows, verify outputs, and ship real web apps or reports faster.",
        ],
      },
      {
        heading: "What Practical AI Learning Covers",
        paragraphs: [
          "At SRS Computer Institute in Sikar, our AI-Powered Development & Automation program focuses on 70% hands-on lab practice with modern tools.",
        ],
        bullets: [
          "Structured prompting & research workflows with Claude, ChatGPT, and Gemini.",
          "AI-assisted coding with Claude Code, OpenAI Codex, and Google Antigravity.",
          "Connecting tools via MCP & n8n automations for real business workflows.",
          "Shipping deployed web projects with a real GitHub portfolio.",
        ],
      },
    ],
  },
  {
    slug: "graphic-design-and-video-editing-guide",
    title: "Graphic Design & Video Editing: Tools, Skills & Freelance Tips",
    summary:
      "Everything a beginner in Sikar should know before learning Photoshop, CorelDRAW, Premiere Pro, and After Effects for creative careers.",
    readTime: "3 min read",
    publishedDate: "2026-12-29",
    category: "Creative Careers",
    relatedCourses: ["graphic-design", "video-editing", "ui-ux-design"],
    sections: [
      {
        heading: "Why Creative Skills Have Local & Global Demand",
        paragraphs: [
          "Every coaching institute, clinic, clothing brand, restaurant, and creator needs posters, branding, packaging, and short-form videos. That means you can find local studio jobs or work remotely with clients across India.",
        ],
      },
      {
        heading: "Core Software Stack to Master",
        paragraphs: [
          "Instead of jumping between random apps, focus on mastering the industry-standard creative toolkit one step at a time.",
        ],
        bullets: [
          "Print & Branding: CorelDRAW and Adobe Illustrator for logos, flex banners, visiting cards, and packaging.",
          "Photo & Social Media: Adobe Photoshop for retouching, thumbnails, ads, and social creatives.",
          "Video & Motion: Premiere Pro for editing and After Effects for motion graphics and reels.",
        ],
      },
    ],
  },
];
