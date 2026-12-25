export interface Course {
  slug: string;
  name: string;
  category: "Web & Software" | "Data & AI" | "Design & Multimedia" | "Accounting & Finance" | "Engineering & CAD" | "Foundations";
  level: "Beginner" | "Intermediate" | "Advanced" | "Beginner to Advanced";
  duration: string;
  badge: string;
  batchStart?: string;
  isPopular?: boolean;
  shortDesc: string;
  fullDesc: string;
  highlights: string[];
  tools: string[];
  curriculum: { module: string; topics: string[] }[];
  whoShouldJoin: string[];
  careerRoles: string[];
  icon: string;
}

export const coursesData: Course[] = [
  {
    slug: "ai-powered-development-automation",
    name: "AI-Powered Development & Automation",
    category: "Data & AI",
    level: "Beginner to Advanced",
    duration: "3 Months (90 Days)",
    badge: "Popular",
    batchStart: "Batches Starting 1st January",
    isPopular: true,
    shortDesc: "Master Claude, Claude Code, OpenAI Codex, ChatGPT, Google Antigravity, Gemini, MCP & n8n to build real apps & automations.",
    fullDesc: "A 90-day career-focused AI program (2 hours/day · 30% theory, 70% practical) for both complete beginners and existing developers. Learn Prompt Engineering, AI Research, and modern AI coding workflows using Claude & Claude Code, OpenAI Codex, ChatGPT, Google Antigravity, and Gemini—building live web apps, MCP/n8n automations, and deployed SaaS products with a GitHub portfolio.",
    highlights: [
      "New Batch Starting 1st January · 2 Hours/Class (5 Days/Week)",
      "Core AI Tools: Claude / Claude Code, OpenAI Codex, ChatGPT, Google Antigravity & Gemini",
      "70% Practical Lab Workflow: Build Websites, APIs, Automations & SaaS",
      "Separate Beginner & Developer Tracks + Verified Certificate"
    ],
    tools: [
      "Claude & Claude Code",
      "OpenAI Codex",
      "ChatGPT",
      "Google Antigravity",
      "Gemini & NotebookLM",
      "MCP & n8n",
      "React / Next.js",
      "Supabase & PostgreSQL",
      "Git, GitHub & Vercel"
    ],
    curriculum: [
      {
        module: "Overview 1: AI Foundations, Prompting & Research",
        topics: [
          "Generative AI, LLMs & structured prompt engineering",
          "ChatGPT, Claude Projects, Gemini Gems & NotebookLM research",
          "Multimodal document, image & workflow productivity"
        ]
      },
      {
        module: "Overview 2: AI Coding Agents (OpenAI Codex, Claude Code & Antigravity)",
        topics: [
          "Repository analysis, debugging & multi-file coding with OpenAI Codex",
          "Agentic app development & browser verification in Google Antigravity",
          "CLI coding, CLAUDE.md skills & codebase workflows with Claude Code"
        ]
      },
      {
        module: "Overview 3: Full-Stack Web Apps, APIs & Databases",
        topics: [
          "Gemini API, JSON structured output & tool calling",
          "Frontend building with HTML, CSS, JavaScript, React & Next.js",
          "Backend REST APIs, Supabase/PostgreSQL CRUD & authentication"
        ]
      },
      {
        module: "Overview 4: Agentic Automation (MCP, n8n) & Live Deployment",
        topics: [
          "AI Agents, Model Context Protocol (MCP) & n8n workflows",
          "Automated testing, security auditing & GitHub portfolio",
          "SaaS project development & live deployment on Vercel"
        ]
      }
    ],
    whoShouldJoin: [
      "Complete beginners starting coding & AI from scratch (Beginner Track)",
      "College students & developers upgrading to AI coding agents (Developer Track)",
      "Freelancers, creators & business owners building apps and automations"
    ],
    careerRoles: [
      "AI-Assisted Full-Stack Developer",
      "AI Automation & Workflow Specialist",
      "Prompt & AI Application Builder",
      "Junior Software Developer"
    ],
    icon: "Cpu"
  },
  {
    slug: "web-design",
    name: "Web Design & UI Fundamentals",
    category: "Web & Software",
    level: "Beginner",
    duration: "3 Months",
    badge: "Popular",
    shortDesc: "HTML5, CSS3, JavaScript, Flexbox/Grid, and responsive modern mobile-first UI design.",
    fullDesc: "Master the fundamentals of frontend web design. Learn how to transform creative design ideas into live, interactive, mobile-responsive websites using modern HTML5 semantic markup, CSS3 styling, animations, and core JavaScript.",
    highlights: [
      "100% Hands-on practical lab sessions",
      "Build 5+ responsive websites from scratch",
      "Mobile-first responsive design standards",
      "SRS Institute Verified Certificate"
    ],
    tools: ["HTML5", "CSS3", "JavaScript", "Bootstrap", "Tailwind CSS", "VS Code", "Git"],
    curriculum: [
      { module: "Module 1: Web Fundamentals & HTML5", topics: ["Internet basics & HTTP", "Semantic HTML5 tags", "Forms, tables & media elements", "SEO-friendly markup structure"] },
      { module: "Module 2: Modern CSS3 & Layouts", topics: ["Box model, typography & colors", "CSS Flexbox in-depth", "CSS Grid architecture", "Media queries & responsive breakpoints"] },
      { module: "Module 3: UI Frameworks & Styling", topics: ["Bootstrap grid & components", "Tailwind CSS utility classes", "Modern transitions & keyframe animations"] },
      { module: "Module 4: Core JavaScript & DOM", topics: ["Variables, functions & data types", "DOM manipulation & event listeners", "Interactive sliders, tabs & mobile drawers"] },
      { module: "Module 5: Project & Live Deployment", topics: ["Git & GitHub basics", "Hosting on Netlify/Vercel", "Performance & mobile testing", "Final Capstone Website"] }
    ],
    whoShouldJoin: ["Beginners & College Students", "Aspiring Frontend Designers", "Small business owners creating their own websites"],
    careerRoles: ["Junior Web Designer", "UI Developer", "Website Specialist", "Freelance Web Designer"],
    icon: "Globe"
  },
  {
    slug: "web-development",
    name: "Web Development (Full Track)",
    category: "Web & Software",
    level: "Intermediate",
    duration: "5-6 Months",
    badge: "Career Track",
    shortDesc: "HTML, CSS, JavaScript, PHP, MySQL, WordPress theme customization, Bootstrap & live deployment.",
    fullDesc: "Comprehensive web development training covering both client-side interfaces and dynamic server-side logic. Build dynamic database-driven web applications, custom WordPress themes, e-commerce setups, and RESTful APIs.",
    highlights: [
      "Dynamic database integration with MySQL",
      "Custom WordPress theme development",
      "Live client-style capstone project",
      "Live server deployment and cPanel management"
    ],
    tools: ["HTML5", "CSS3", "JavaScript", "PHP", "MySQL", "WordPress", "Bootstrap", "XAMPP", "GitHub"],
    curriculum: [
      { module: "Module 1: Advanced Frontend Essentials", topics: ["Semantic UI & responsive grids", "Modern JavaScript (ES6+)", "Fetch API & asynchronous requests"] },
      { module: "Module 2: Server-Side Programming with PHP", topics: ["PHP syntax, superglobals & sessions", "Form processing & input sanitization", "Object-Oriented PHP concepts"] },
      { module: "Module 3: Relational Databases & MySQL", topics: ["Database schema design", "SQL queries, joins & aggregates", "CRUD operations with PDO"] },
      { module: "Module 4: WordPress CMS Development", topics: ["WordPress architecture & themes", "Custom post types & ACF", "WooCommerce store setup & payment gates"] },
      { module: "Module 5: Security & Deployment", topics: ["Authentication & SQL injection defense", "Hosting on live domain & SSL setup", "Final Dynamic Capstone Project"] }
    ],
    whoShouldJoin: ["BCA, B.Sc IT & Engineering students", "Career changers entering software development", "Freelancers aiming to build client websites"],
    careerRoles: ["PHP Developer", "WordPress Developer", "Web Developer", "Backend Associate"],
    icon: "Code"
  },
  {
    slug: "data-analytics",
    name: "Data Analytics & Business Intelligence",
    category: "Data & AI",
    level: "Intermediate",
    duration: "6-12 Months",
    badge: "High Demand",
    shortDesc: "Advanced Excel, Python for Data Analysis, SQL, Power BI, interactive dashboards & executive reporting.",
    fullDesc: "Become an industry-ready Data Analyst. Transform raw business data into actionable executive insights using Advanced Excel, SQL database querying, Python statistical libraries (Pandas, NumPy), and Microsoft Power BI interactive dashboards.",
    highlights: [
      "End-to-end business case studies",
      "Real-world dataset cleaning and transformation",
      "Executive dashboard design in Power BI",
      "Placement preparation and technical mock interviews"
    ],
    tools: ["Advanced Excel", "Power BI", "SQL / PostgreSQL", "Python", "Pandas", "NumPy", "DAX"],
    curriculum: [
      { module: "Module 1: Advanced Excel for Analytics", topics: ["VLOOKUP, XLOOKUP, INDEX/MATCH", "Pivot Tables & Pivot Charts", "Power Query data transformation", "What-If analysis & Solver"] },
      { module: "Module 2: SQL Database Mastery", topics: ["Relational database fundamentals", "Complex SQL joins, subqueries & CTEs", "Window functions & data aggregation"] },
      { module: "Module 3: Python for Data Analysis", topics: ["Python fundamentals for data", "Pandas dataframes & cleaning", "Data visualization with Matplotlib & Seaborn"] },
      { module: "Module 4: Power BI & Business Intelligence", topics: ["Data modeling & relationships", "DAX calculated columns & measures", "Interactive drill-down reports & publishing"] },
      { module: "Module 5: Real-World Business Capstone", topics: ["Sales & marketing dashboard", "Financial performance insights", "Executive presentation & portfolio"] }
    ],
    whoShouldJoin: ["Graduates looking for high-paying data roles", "Commerce and B.Com / B.Sc students", "Professionals wanting to transition into analytics"],
    careerRoles: ["Data Analyst", "Business Intelligence Analyst", "MIS Executive", "Reporting Analyst"],
    icon: "BarChart3"
  },
  {
    slug: "tally-erp-gst",
    name: "Tally Prime with GST & Accounting",
    category: "Accounting & Finance",
    level: "Beginner",
    duration: "2-3 Months",
    badge: "Job Ready",
    shortDesc: "Computerized accounting, GST calculation & return filing, billing, e-way bills, TDS and inventory management.",
    fullDesc: "Get practical, job-ready accounting expertise on the latest Tally Prime software. Learn day-to-day business accounting, voucher entry, inventory management, GST compliance, e-invoicing, payroll, and final financial statement preparation.",
    highlights: [
      "Real business voucher entries & case studies",
      "Live GST calculation & return filing procedures",
      "Hands-on inventory & payroll workflows",
      "Direct placement assistance in Sikar & Jaipur firms"
    ],
    tools: ["Tally Prime", "Tally.ERP 9", "Advanced Excel for Accounts", "GST Portal Simulator", "E-Way Bill System"],
    curriculum: [
      { module: "Module 1: Accounting Principles & Tally Setup", topics: ["Fundamentals of double-entry accounting", "Company creation & chart of accounts", "Ledger groups & master configurations"] },
      { module: "Module 2: Voucher Entry & Daybook", topics: ["Payment, receipt, contra & journal vouchers", "Sales & purchase invoice creation", "Daybook and bank reconciliation (BRS)"] },
      { module: "Module 3: Inventory & Order Management", topics: ["Stock groups, items & units of measure", "Purchase order & sales order cycle", "Stock valuation & godown transfers"] },
      { module: "Module 4: GST Compliance in Tally Prime", topics: ["CGST, SGST, IGST calculation", "E-invoicing & E-Way Bill generation", "GSTR-1, GSTR-3B report generation"] },
      { module: "Module 5: Payroll & Financial Statements", topics: ["Employee pay heads, attendance & salary slips", "Profit & Loss, Balance Sheet preparation", "Audit trail & data backup"] }
    ],
    whoShouldJoin: ["Commerce / B.Com / 12th Pass Students", "Accountants wanting to upgrade to Tally Prime", "Small business owners managing their own accounts"],
    careerRoles: ["Accountant", "Tally Operator", "GST Billing Executive", "Audit Assistant"],
    icon: "Receipt"
  },
  {
    slug: "full-stack-development",
    name: "Full Stack Software Development",
    category: "Web & Software",
    level: "Advanced",
    duration: "7-8 Months",
    badge: "Premium Career",
    shortDesc: "Modern JavaScript, React, Next.js, Node.js, Express, REST APIs, PostgreSQL/MongoDB and DevOps.",
    fullDesc: "A rigorous professional development program engineered to take you from core programming to building scalable, production-grade web applications. Master the full stack from responsive React frontend to robust Node.js backend architecture.",
    highlights: [
      "Build 3 full-stack portfolio applications",
      "Production architecture with Next.js & modern databases",
      "Authentication, payment gateway & real-time sockets",
      "1-on-1 code reviews and technical mock interviews"
    ],
    tools: ["React.js", "Next.js", "Node.js", "Express.js", "TypeScript", "PostgreSQL", "MongoDB", "Prisma", "Tailwind CSS", "GitHub"],
    curriculum: [
      { module: "Module 1: Advanced JavaScript & TypeScript", topics: ["ES6+, closures, prototypes, async/await", "TypeScript types, interfaces & generics", "Modern tooling (Vite, npm, Git)"] },
      { module: "Module 2: React & Next.js Frontend", topics: ["React hooks, state management, component architecture", "Next.js App Router, SSR, SSG & Server Components", "Tailwind CSS & component styling"] },
      { module: "Module 3: Node.js & Express Backend", topics: ["RESTful API architecture", "Middleware, routing & error handling", "JWT authentication & cookie security"] },
      { module: "Module 4: Database Architecture", topics: ["PostgreSQL schema design & queries", "MongoDB document modeling", "Prisma ORM migrations & relations"] },
      { module: "Module 5: Capstone Full-Stack App", topics: ["Payment gateway integration", "File uploads & cloud storage", "Docker & deployment on Vercel/Render"] }
    ],
    whoShouldJoin: ["B.Tech / MCA / BCA students seeking IT placements", "Programmers wanting modern full-stack skills", "Tech career transitioners"],
    careerRoles: ["Full Stack Developer", "Frontend Engineer", "Backend Developer", "React Developer"],
    icon: "Layers"
  },
  {
    slug: "ui-ux-design",
    name: "UI / UX Design & Product Design",
    category: "Design & Multimedia",
    level: "Intermediate",
    duration: "6-12 Months",
    badge: "Creative",
    shortDesc: "User research, wireframing, Figma, Adobe XD, design systems, mobile app UI and interactive prototyping.",
    fullDesc: "Master the craft of user experience (UX) and user interface (UI) design. Learn user psychology, wireframing, high-fidelity visual design, interactive prototypes, usability testing, and design systems in Figma and Adobe creative tools.",
    highlights: [
      "Design 2 complete mobile app & web UX case studies",
      "Comprehensive Figma mastery (Auto-layout, Components, Variables)",
      "Interactive animations and prototyping",
      "Portfolio building on Behance and Dribbble"
    ],
    tools: ["Figma", "Adobe XD", "Adobe Photoshop", "Adobe Illustrator", "FigJam", "Miro"],
    curriculum: [
      { module: "Module 1: UX Fundamentals & Research", topics: ["Design thinking methodology", "User interviews & persona mapping", "User journey & information architecture"] },
      { module: "Module 2: Wireframing & Low-Fidelity", topics: ["Paper sketching & low-fi wireframes", "User flows & clickable skeletons", "Usability evaluation"] },
      { module: "Module 3: Visual Design & Figma Mastery", topics: ["Typography, 8pt grid & color harmony", "Figma Auto Layout, components & variants", "Variables, design tokens & design systems"] },
      { module: "Module 4: High-Fidelity Prototyping", topics: ["Smart animate & micro-interactions", "Mobile app UI & desktop dashboards", "Design handoff & developer specifications"] },
      { module: "Module 5: Portfolio Case Study", topics: ["Writing a UX case study", "Behance & Dribbble showcase", "Interview preparation for product design"] }
    ],
    whoShouldJoin: ["Creative students & graphic designers transitioning to UI/UX", "Developers wanting design expertise", "Anyone interested in digital product creation"],
    careerRoles: ["UI/UX Designer", "Product Designer", "Figma Specialist", "Visual Designer"],
    icon: "Palette"
  },
  {
    slug: "artificial-intelligence",
    name: "Artificial Intelligence & Machine Learning",
    category: "Data & AI",
    level: "Advanced",
    duration: "5-6 Months",
    badge: "Future Tech",
    shortDesc: "Machine learning algorithms, Python, AI tools, LLM prompt engineering, neural networks & computer vision basics.",
    fullDesc: "Enter the world of modern Artificial Intelligence. Understand core machine learning concepts, supervised and unsupervised algorithms, prompt engineering with large language models, AI automation, and building intelligent predictive systems in Python.",
    highlights: [
      "Hands-on machine learning predictive models",
      "Generative AI and prompt engineering workflows",
      "Real-world dataset model training & evaluation",
      "Institute certification with live projects"
    ],
    tools: ["Python", "Scikit-Learn", "TensorFlow basics", "Jupyter Notebooks", "Hugging Face", "OpenAI APIs"],
    curriculum: [
      { module: "Module 1: Python for AI & Math Basics", topics: ["Python data structures & NumPy", "Linear algebra & calculus foundations", "Data visualization for AI"] },
      { module: "Module 2: Machine Learning Core", topics: ["Supervised learning (Regression, Classification)", "Unsupervised learning (K-Means, PCA)", "Model evaluation, metrics & cross-validation"] },
      { module: "Module 3: Neural Networks & Deep Learning", topics: ["Perceptrons & multilayer neural nets", "Introduction to TensorFlow / Keras", "Convolutional Neural Networks (CNN) intro"] },
      { module: "Module 4: Generative AI & LLMs", topics: ["Prompt engineering methodologies", "Working with LLM APIs & embeddings", "Building AI chatbots and assistants"] },
      { module: "Module 5: AI Project Deployment", topics: ["Model serialization (Pickle/Joblib)", "Streamlit web UI for AI models", "Live Capstone Project"] }
    ],
    whoShouldJoin: ["Tech students and engineers", "Data enthusiasts wanting AI specialization", "Professionals seeking future-proof tech skills"],
    careerRoles: ["AI Associate", "Machine Learning Trainee", "Prompt Engineer", "AI Solutions Developer"],
    icon: "Cpu"
  },
  {
    slug: "3d-designing",
    name: "3D Modeling, Texturing & Animation",
    category: "Design & Multimedia",
    level: "Intermediate",
    duration: "4-5 Months",
    badge: "Creative",
    shortDesc: "Blender, 3D modeling, UV unwrapping, lighting, materials, rendering and animation fundamentals.",
    fullDesc: "Unleash your creativity in 3D digital art. Master Blender for 3D asset modeling, realistic material texturing, studio lighting setups, camera animation, and photorealistic rendering for games, advertising, and architectural visualization.",
    highlights: [
      "Model hard-surface objects, environments & props",
      "Realistic PBR material shaders and lighting",
      "Camera movement and basic 3D animation",
      "Ready-to-showcase 3D portfolio renders"
    ],
    tools: ["Blender", "3ds Max", "Photoshop", "Cycles & Eevee Render Engines"],
    curriculum: [
      { module: "Module 1: Blender Navigation & Modeling", topics: ["Blender UI, shortcuts & viewport navigation", "Mesh editing, extrusions & bevels", "Modifiers (Mirror, Subdivision, Boolean)"] },
      { module: "Module 2: Hard-Surface & Product Modeling", topics: ["Product design modeling (bottles, gadgets)", "Topology & quad geometry best practices", "Low-poly vs high-poly models"] },
      { module: "Module 3: UV Unwrapping & Materials", topics: ["UV unwrapping principles", "PBR shaders, roughness & normal maps", "Procedural nodes in Shader Editor"] },
      { module: "Module 4: Studio Lighting & Rendering", topics: ["Three-point lighting & HDRI environments", "Cycles photorealism vs Eevee real-time", "Depth of field & camera composition"] },
      { module: "Module 5: Animation & Showreel", topics: ["Keyframe animation & camera walkthroughs", "Turntable product animations", "Final Render Showreel export"] }
    ],
    whoShouldJoin: ["Animators, game enthusiasts, and artists", "Designers wanting 3D visualization capabilities", "Architectural modelers"],
    careerRoles: ["3D Modeler", "3D Visualizer", "Blender Artist", "Game Asset Designer"],
    icon: "Box"
  },
  {
    slug: "graphic-design",
    name: "Professional Graphic Designing",
    category: "Design & Multimedia",
    level: "Beginner",
    duration: "6-12 Months",
    badge: "Creative",
    shortDesc: "CorelDRAW, Adobe Photoshop, Adobe Illustrator, Canva Pro, brand identity and commercial printing.",
    fullDesc: "Comprehensive creative training covering visual communication, vector illustration, image retouching, brand identity design, social media marketing creatives, and offset print prepress production.",
    highlights: [
      "Over 25 real design assignments (logos, packaging, banners)",
      "Prepress and printing technology knowledge",
      "Social media design standards and ad guidelines",
      "Professional Behance portfolio setup"
    ],
    tools: ["CorelDRAW", "Adobe Photoshop", "Adobe Illustrator", "Canva Pro"],
    curriculum: [
      { module: "Module 1: Design Fundamentals", topics: ["Color theory (CMYK vs RGB)", "Typography rules & font pairing", "Composition, balance & whitespace"] },
      { module: "Module 2: CorelDRAW for Print & Signage", topics: ["Vector shapes, Pen tool & shaping", "Flex banners, hoardings & pamphlets", "Color separations & prepress offset setup"] },
      { module: "Module 3: Adobe Photoshop for Raster Editing", topics: ["Layer masks, blending modes & selections", "Photo retouching, manipulation & effects", "Social media banners & thumbnails"] },
      { module: "Module 4: Adobe Illustrator for Branding", topics: ["Vector illustration & logo design", "Business stationery & brand guidelines", "Vector icons & character graphics"] },
      { module: "Module 5: Canva Pro & Portfolio", topics: ["Rapid template creation in Canva", "Packaging & merchandise mockups", "Behance portfolio presentation"] }
    ],
    whoShouldJoin: ["Creative individuals and 10th/12th students", "Entrepreneurs wanting branding skills", "Freelancers and content creators"],
    careerRoles: ["Graphic Designer", "Brand Identity Designer", "Social Media Creative Artist", "Print Media Specialist"],
    icon: "Image"
  },
  {
    slug: "video-editing",
    name: "Video Editing & Motion Graphics",
    category: "Design & Multimedia",
    level: "Intermediate",
    duration: "6-12 Months",
    badge: "Popular",
    shortDesc: "Adobe Premiere Pro, After Effects, CapCut Pro, cinematic color grading, sound design and YouTube/Reels creation.",
    fullDesc: "Master the art of visual storytelling. Learn timeline pacing, multi-camera editing, cinematic transitions, color grading with LUTs, audio cleanup, visual effects, and dynamic motion graphic titles in Adobe Premiere Pro and After Effects.",
    highlights: [
      "Edit YouTube videos, Instagram Reels, and corporate promos",
      "Audio mixing, sound effects (SFX) and beat syncing",
      "Cinematic color grading and green screen keying",
      "Motion typography and title animations"
    ],
    tools: ["Adobe Premiere Pro", "Adobe After Effects", "CapCut Pro", "Adobe Audition"],
    curriculum: [
      { module: "Module 1: Video Fundamentals & Premiere Pro", topics: ["Resolutions, frame rates (24p, 60p, 4K)", "Workspace, media import & timeline cutting", "J-cuts, L-cuts & pacing storytelling"] },
      { module: "Module 2: Audio Engineering & Sound Design", topics: ["Audio cleanup & background noise removal", "Voiceover leveling & background music ducking", "Impact sound effects (SFX) synchronization"] },
      { module: "Module 3: Color Correction & Grading", topics: ["Lumetri Color panels & waveform scopes", "LUTs application & film looks", "Skin tone correction & color matching"] },
      { module: "Module 4: Adobe After Effects Motion Graphics", topics: ["Keyframe animation & motion curves", "Dynamic typography, lower thirds & titles", "Green screen (chroma key) & masking"] },
      { module: "Module 5: Viral Short-Form Content & Showreel", topics: ["Fast-paced Reels & YouTube Shorts editing", "Captions, sound effects & retention hacks", "Export settings for YouTube, Instagram & clients"] }
    ],
    whoShouldJoin: ["YouTubers and content creators", "Videographers wanting professional editing skills", "Marketing and media students"],
    careerRoles: ["Video Editor", "Motion Graphics Artist", "Reels / Content Creator", "YouTube Video Producer"],
    icon: "Video"
  },
  {
    slug: "digital-marketing",
    name: "Digital Marketing & Performance Growth",
    category: "Web & Software",
    level: "Intermediate",
    duration: "4-5 Months",
    badge: "High Demand",
    shortDesc: "Search Engine Optimization (SEO), Google Ads, Meta Ads, Social Media Marketing, Analytics & Lead Generation.",
    fullDesc: "Become a performance digital marketer. Learn search engine optimization to rank websites #1 on Google, run high-converting paid advertising campaigns on Google and Meta (Facebook/Instagram), manage social media communities, and generate real client leads.",
    highlights: [
      "Run live ad campaigns with real budget case studies",
      "Live website SEO audit and ranking techniques",
      "High-conversion landing page design strategies",
      "100% practical, metrics-driven learning"
    ],
    tools: ["Google Ads", "Meta Ads Manager", "Google Analytics 4", "Google Search Console", "Canva", "Mailchimp"],
    curriculum: [
      { module: "Module 1: Digital Marketing Strategy", topics: ["Digital marketing overview & customer funnels", "Competitor research & buyer persona", "Content marketing strategies"] },
      { module: "Module 2: Search Engine Optimization (SEO)", topics: ["Keyword research & search intent", "On-page SEO, meta tags & content optimization", "Off-page backlink strategies & Local SEO for Google Maps"] },
      { module: "Module 3: Google Ads (PPC)", topics: ["Search campaigns & keyword bidding", "Display, Performance Max & YouTube video ads", "Quality score optimization & negative keywords"] },
      { module: "Module 4: Meta Ads (Facebook & Instagram)", topics: ["Meta Business Suite & Pixel tracking", "Custom audiences & lookalike targeting", "Lead generation & WhatsApp message ad campaigns"] },
      { module: "Module 5: Analytics & Growth Reporting", topics: ["Google Analytics 4 event tracking", "Conversion rate optimization (CRO)", "Freelancing & client pitch deck creation"] }
    ],
    whoShouldJoin: ["Students seeking marketing careers", "Business owners wanting online sales growth", "Freelance digital marketers"],
    careerRoles: ["Digital Marketing Executive", "SEO Specialist", "PPC / Performance Marketer", "Social Media Manager"],
    icon: "TrendingUp"
  },
  {
    slug: "autocad",
    name: "AutoCAD 2D & 3D Engineering Drafting",
    category: "Engineering & CAD",
    level: "Intermediate",
    duration: "6-12 Months",
    badge: "Engineering",
    shortDesc: "Architectural floor plans, civil drawings, 2D drafting, 3D modeling, dimensions, layers and plotting.",
    fullDesc: "Professional CAD drafting course for civil engineering, architecture, and mechanical drafting. Learn standard industry drawing commands, precise dimensioning, layer management, architectural floor plans, elevations, sections, and 3D modeling.",
    highlights: [
      "Real architectural house plan assignments",
      "Civil site plans and municipal approval drawing standards",
      "Complete layer and block library management",
      "Course completion certificate recognized across firms"
    ],
    tools: ["AutoCAD 2D", "AutoCAD 3D", "Autodesk Viewer", "PDF Plotting & Layout Standards"],
    curriculum: [
      { module: "Module 1: AutoCAD Interface & Basic Tools", topics: ["Workspace setup & coordinate systems", "Draw commands (Line, Circle, Arc, Polyline)", "Modify commands (Trim, Offset, Mirror, Array)"] },
      { module: "Module 2: Precision Drafting & Layers", topics: ["Object snaps & tracking", "Layer management, colors & linetypes", "Dimensioning styles & tolerances"] },
      { module: "Module 3: Blocks & Architectural Plans", topics: ["Creating blocks & dynamic blocks", "Residential floor plans (Vastu compliant layout)", "Doors, windows & furniture placement"] },
      { module: "Module 4: Elevations, Sections & Municipal Maps", topics: ["Front elevation drafting", "Cross-sectional structural details", "Municipal approval submission drawings"] },
      { module: "Module 5: 3D Modeling & Layout Plotting", topics: ["3D solid modeling & extrusions", "Paper space layout & title blocks", "Scale plotting to PDF and DWG export"] }
    ],
    whoShouldJoin: ["Civil / Mechanical / Architecture students (Diploma, B.Tech, ITI)", "Draftsmen and site supervisors", "Professionals working in construction"],
    careerRoles: ["AutoCAD Draftsman", "CAD Designer", "Civil Layout Drafter", "Architectural Assistant"],
    icon: "Compass"
  },
  {
    slug: "architecture",
    name: "Architectural Design & 3D Visualization",
    category: "Engineering & CAD",
    level: "Intermediate",
    duration: "6-12 Months",
    badge: "Professional",
    shortDesc: "SketchUp, V-Ray, Lumion, Revit & 3ds Max for photorealistic architectural walkthroughs and exterior/interior rendering.",
    fullDesc: "Elite visualization training for architects, interior designers, and visualizers. Master SketchUp for rapid 3D modeling, Autodesk Revit for BIM modeling, and V-Ray/Lumion for photorealistic lighting, materials, and cinematic walkthrough animation.",
    highlights: [
      "Complete residential and commercial building visualization",
      "Photorealistic day and night exterior lighting",
      "Interior room staging with realistic textures",
      "Cinematic video walkthrough exports"
    ],
    tools: ["Trimble SketchUp", "Autodesk Revit", "V-Ray", "Lumion", "3ds Max", "Photoshop"],
    curriculum: [
      { module: "Module 1: 3D Modeling in SketchUp", topics: ["Precision architectural modeling", "Components, groups & extension warehouse", "Interior millwork, false ceilings & modular kitchens"] },
      { module: "Module 2: Autodesk Revit Architecture", topics: ["BIM fundamentals & wall systems", "Doors, windows, roofs & stairs", "Elevation views, schedules & quantities"] },
      { module: "Module 3: V-Ray for Photorealistic Rendering", topics: ["PBR architectural materials (glass, wood, marble)", "V-Ray Sun, dome light & interior IES lights", "Render elements & camera exposure"] },
      { module: "Module 4: Lumion Architectural Walkthroughs", topics: ["Importing models & landscape terrain", "Realistic vegetation, cars, water & people", "Cinematic camera paths & video rendering"] },
      { module: "Module 5: Final Architectural Presentation", topics: ["Post-processing in Photoshop", "Architectural presentation boards", "Client pitch project portfolio"] }
    ],
    whoShouldJoin: ["Architecture and Interior Design students", "3D Architectural visualizers", "Civil engineers and contractors"],
    careerRoles: ["3D Architectural Visualizer", "Interior 3D Designer", "BIM Modeler", "3D Walkthrough Artist"],
    icon: "Building"
  },
  {
    slug: "advanced-excel",
    name: "Advanced Excel & MIS Reporting",
    category: "Accounting & Finance",
    level: "Beginner",
    duration: "1.5 Months",
    badge: "Office Essential",
    shortDesc: "Pivot tables, VLOOKUP, XLOOKUP, advanced formulas, Power Query, automated macros and MIS dashboards.",
    fullDesc: "Master the most widely used business software in the corporate world. Go from basic spreadsheets to advanced financial modeling, automated data cleaning with Power Query, complex formula nesting (XLOOKUP, INDEX-MATCH), and interactive MIS executive dashboards.",
    highlights: [
      "Over 50+ business formulas practiced with real data",
      "Automate repetitive daily tasks with Power Query",
      "Build interactive corporate KPI dashboards",
      "Instant value for any office or corporate job"
    ],
    tools: ["Microsoft Excel (365 / 2021)", "Power Query", "Pivot Tables & Pivot Charts", "VBA & Macros basics"],
    curriculum: [
      { module: "Module 1: Core Formula Mastery", topics: ["Logical functions (IF, Nested IF, IFS, AND, OR)", "Text manipulation (CONCAT, TEXTSPLIT, TRIM)", "Date & Time financial functions"] },
      { module: "Module 2: Advanced Lookup Functions", topics: ["VLOOKUP with approximate & exact match", "INDEX and MATCH two-way lookup", "Modern XLOOKUP & XMATCH formulas"] },
      { module: "Module 3: Data Cleaning & Validation", topics: ["Data validation rules & dropdown lists", "Conditional formatting with formulas", "Removing duplicates & text-to-columns"] },
      { module: "Module 4: Pivot Tables & Power Query", topics: ["Advanced Pivot Tables & calculated fields", "Slicers, timelines & dynamic charts", "Power Query data import, merge & unpivot"] },
      { module: "Module 5: Interactive MIS Dashboard", topics: ["Executive KPI summary cards", "Dynamic chart interactivity", "Basic Macro recording for automation"] }
    ],
    whoShouldJoin: ["Graduates and college students seeking office jobs", "Working professionals wanting faster workflows", "Accountants and business managers"],
    careerRoles: ["MIS Executive", "Data Entry Operator", "Operations Assistant", "Back Office Executive"],
    icon: "Table"
  },
  {
    slug: "basic-computer",
    name: "Computer Fundamentals & Office Suite",
    category: "Foundations",
    level: "Beginner",
    duration: "1 Month",
    badge: "Starter",
    shortDesc: "Operating systems, Microsoft Word, Excel, PowerPoint, fast English/Hindi typing, email and internet safety.",
    fullDesc: "The ultimate beginner-friendly foundation for everyone new to computers. Learn Windows operating systems, fast typing techniques, formatting documents in MS Word, spreadsheets in MS Excel, presentations in MS PowerPoint, official emailing, and digital banking safety.",
    highlights: [
      "100% individual computer per student",
      "Personal trainer guidance for complete beginners",
      "English and Hindi typing speed training",
      "Official course completion certificate"
    ],
    tools: ["Windows 11", "MS Word", "MS Excel", "MS PowerPoint", "English & Hindi Typing", "Email & Internet"],
    curriculum: [
      { module: "Module 1: Computer Basics & Windows OS", topics: ["Parts of a computer & hardware essentials", "Windows desktop, files, folders & shortcuts", "Settings, printing & external storage devices"] },
      { module: "Module 2: Hindi & English Typing", topics: ["Finger placement & home row keys", "Typing speed & accuracy drills", "Hindi typing basics (Kruti Dev / Remington)"] },
      { module: "Module 3: Microsoft Word (Document Writing)", topics: ["Official letters, resumes & applications", "Font styling, bullet lists & paragraph spacing", "Tables, headers/footers & page borders"] },
      { module: "Module 4: Microsoft Excel (Basic Spreadsheets)", topics: ["Rows, columns & cell formatting", "Basic arithmetic formulas (SUM, AVERAGE, MIN, MAX)", "Printing setup & border formatting"] },
      { module: "Module 5: PowerPoint & Online Services", topics: ["Creating presentation slides with animations", "Gmail: professional emailing & attachments", "Online bill payments, net banking & cyber safety"] }
    ],
    whoShouldJoin: ["School & college students", "Government job aspirants preparing for computer tests", "Homemakers and seniors wanting computer literacy"],
    careerRoles: ["Computer Operator", "Office Assistant", "Typist / Data Clerk", "Receptionist"],
    icon: "Monitor"
  },
  {
    slug: "data-science",
    name: "Data Science & Machine Learning",
    category: "Data & AI",
    level: "Advanced",
    duration: "12-13 Months",
    badge: "Flagship",
    shortDesc: "Python, Mathematics & Statistics, SQL, Power BI, Machine Learning models, Deep Learning & real-world projects.",
    fullDesc: "Our flagship advanced program in data science. Learn mathematical statistics, probability, big data manipulation, predictive machine learning pipelines, natural language processing, deep learning, and end-to-end cloud model deployment.",
    highlights: [
      "Comprehensive 12-13 month in-depth master curriculum",
      "5+ live industry projects on real Kaggle & enterprise datasets",
      "Resume preparation, portfolio website & placement support",
      "Mentorship from experienced senior data specialists"
    ],
    tools: ["Python", "SQL", "Pandas", "NumPy", "Scikit-Learn", "Power BI", "TensorFlow", "Keras", "Git", "Streamlit"],
    curriculum: [
      { module: "Module 1: Python Programming Foundations", topics: ["Data types, loops, functions, OOP in Python", "File handling, JSON & API interactions", "Git & GitHub version control"] },
      { module: "Module 2: Statistics & Exploratory Data Analysis", topics: ["Descriptive & inferential statistics", "Probability distributions & hypothesis testing", "Data wrangling with Pandas & visualization"] },
      { module: "Module 3: SQL for Enterprise Data", topics: ["Relational databases & SQL queries", "Data aggregation, joins, subqueries & views", "Database indexing & query optimization"] },
      { module: "Module 4: Supervised & Unsupervised Machine Learning", topics: ["Linear/Logistic Regression, Decision Trees, Random Forests", "Support Vector Machines & XGBoost", "K-Means, Hierarchical Clustering & PCA"] },
      { module: "Module 5: Deep Learning & Neural Networks", topics: ["Artificial Neural Networks (ANN) in TensorFlow", "Convolutional Neural Networks (CNN) for images", "Natural Language Processing (NLP) & text sentiment"] },
      { module: "Module 6: Capstone Project & Cloud Deployment", topics: ["End-to-end pipeline creation", "Web app interface with Streamlit", "Model deployment on cloud & interview prep"] }
    ],
    whoShouldJoin: ["Engineering, BCA, MCA, B.Sc Mathematics students", "IT professionals upskilling to high-salary tech", "Analytical minds wanting to build AI systems"],
    careerRoles: ["Data Scientist", "Machine Learning Engineer", "Senior Data Analyst", "Predictive Analytics Specialist"],
    icon: "Database"
  },
  {
    slug: "cyber-security",
    name: "Cyber Security & Ethical Hacking",
    category: "Web & Software",
    level: "Advanced",
    duration: "12-13 Months",
    badge: "High Demand",
    shortDesc: "Ethical hacking, network defense, penetration testing, web security, digital forensics, malware analysis & SOC.",
    fullDesc: "A comprehensive, hands-on defensive and offensive security training program. Learn computer networking protocols, Linux command line, vulnerability assessment, web application security (OWASP Top 10), penetration testing, Wireshark packet analysis, and security operations.",
    highlights: [
      "Hands-on virtual cyber lab environments",
      "Practical penetration testing against simulated vulnerable targets",
      "Defensive networking & incident response fundamentals",
      "Ethical hacking code of conduct and industry standards"
    ],
    tools: ["Kali Linux", "Wireshark", "Nmap", "Burp Suite", "Metasploit", "Snort", "Linux Terminal"],
    curriculum: [
      { module: "Module 1: Networking & Linux Essentials", topics: ["TCP/IP, OSI model, subnetting, ports & protocols", "Kali Linux setup, terminal commands & bash scripting", "Network reconnaissance & packet capture with Wireshark"] },
      { module: "Module 2: Vulnerability Assessment & Scanning", topics: ["Footprinting & information gathering (OSINT)", "Port scanning & OS detection with Nmap", "Vulnerability scanners (Nessus/OpenVAS)"] },
      { module: "Module 3: Web Application Security (OWASP Top 10)", topics: ["SQL Injection & prevention", "Cross-Site Scripting (XSS) & CSRF", "Burp Suite proxy interception & parameter tampering"] },
      { module: "Module 4: System Hacking & Exploitation", topics: ["Metasploit Framework basics", "Password cracking & hash analysis", "Wireless network security & authentication attacks"] },
      { module: "Module 5: Digital Forensics & SOC Defense", topics: ["Log analysis, intrusion detection with Snort", "Malware analysis sandbox basics", "Incident response & security compliance"] }
    ],
    whoShouldJoin: ["Tech students fascinated by network security and hacking", "System administrators and network engineers", "BCA / B.Tech / MCA students"],
    careerRoles: ["Cyber Security Analyst", "Junior Penetration Tester", "SOC Analyst Tier 1", "Information Security Specialist"],
    icon: "ShieldCheck"
  },
  {
    slug: "cnc-design",
    name: "CNC Design & Industrial Toolpath",
    category: "Engineering & CAD",
    level: "Intermediate",
    duration: "6-12 Months",
    badge: "Industrial",
    shortDesc: "Photoshop, AutoCAD, Fusion 360, ArtCAM, vector relief carving, 2D/3D toolpaths and CNC router operations.",
    fullDesc: "Specialized computer-aided manufacturing (CAM) training for CNC router, stone carving, wooden furniture design, and metal cutting machines. Learn vector creation in CorelDRAW/AutoCAD, 3D relief modeling in ArtCAM, toolpath simulation, and G-code generation.",
    highlights: [
      "Real wood and stone carving design projects",
      "Tool selection (v-bits, ball nose, end mills) and feed rate optimization",
      "2D cutting, pocketing, engraving, and 3D relief toolpaths",
      "High demand in Sikar and Rajasthan furniture & marble industries"
    ],
    tools: ["ArtCAM", "Fusion 360", "AutoCAD", "CorelDRAW", "Photoshop", "CNC Simulators"],
    curriculum: [
      { module: "Module 1: 2D Vector Drawing for CNC", topics: ["Vector drawing in AutoCAD & CorelDRAW", "Node editing, curve smoothing & vector joining", "DXF & DWG file cleanup for CNC machines"] },
      { module: "Module 2: ArtCAM 2D Machining Toolpaths", topics: ["ArtCAM interface & material setup", "Profile cutting (inside, outside, on vector)", "Area clearance (pocketing), drilling & V-carving"] },
      { module: "Module 3: 3D Relief Modeling in ArtCAM", topics: ["Shape Editor (dome, cone, pyramid, plane)", "Importing 3D STL & grayscale heightmaps", "Sculpting tools, smoothing & relief blending"] },
      { module: "Module 4: 3D Toolpath Strategy & Simulation", topics: ["3D raster machining & 3D z-level roughing", "Ball nose finishing passes & stepover calculation", "Machine collision check & material simulation"] },
      { module: "Module 5: G-Code Post-Processing & Live Machine Prep", topics: ["Post-processor selection for various CNC controllers (DSP, Mach3)", "G-code generation, origin zeroing (X, Y, Z)", "Hands-on cutting workflow & safety guidelines"] }
    ],
    whoShouldJoin: ["Woodworking, marble, furniture & fabrication business owners", "CNC machine operators wanting design skills", "ITI and polytechnic mechanical students"],
    careerRoles: ["CNC Programmer & Designer", "ArtCAM Specialist", "Furniture CAD/CAM Modeler", "CNC Router Operator"],
    icon: "Wrench"
  },
  {
    slug: "python-programming",
    name: "Python Programming",
    category: "Web & Software",
    level: "Beginner",
    duration: "3 Months",
    badge: "Popular",
    shortDesc: "Core Python syntax, functions, OOP, file handling, APIs, SQLite databases & automation scripting.",
    fullDesc: "Build a rock-solid programming foundation with Python — the world's most versatile language for software development, automation, data analysis, and AI. Learn from zero coding experience through practical lab exercises, problem-solving, OOP, and real-world Python projects.",
    highlights: [
      "Beginner-friendly coding from scratch in computer labs",
      "Hands-on problem solving, logic building & debugging",
      "Build 4+ real Python automation & database mini-projects",
      "Strong foundation for Data Science, AI & Django/Backend"
    ],
    tools: ["Python 3", "VS Code", "PyCharm", "Git & GitHub", "SQLite / SQL", "REST APIs"],
    curriculum: [
      { module: "Module 1: Python Basics & Logic Building", topics: ["Variables, data types & operators", "Conditional statements (if/elif/else)", "For/while loops & pattern problems"] },
      { module: "Module 2: Data Structures & Functions", topics: ["Lists, tuples, sets & dictionaries", "String manipulation & comprehensions", "Functions, recursion & lambda expressions"] },
      { module: "Module 3: Object-Oriented Programming (OOP)", topics: ["Classes, objects & constructors", "Inheritance, polymorphism & encapsulation", "Modules, packages & virtual environments"] },
      { module: "Module 4: Files, Exceptions & Databases", topics: ["Reading/writing CSV, JSON & text files", "Try/except error handling", "Connecting Python with SQLite/MySQL databases"] },
      { module: "Module 5: APIs, Automation & Capstone", topics: ["Fetching web APIs with Requests", "Task automation scripts", "Final practical Python capstone project"] }
    ],
    whoShouldJoin: ["School & college students (11th/12th, BCA, B.Tech, B.Sc)", "Complete beginners wanting to learn coding", "Aspiring Data Analysts & Backend Developers"],
    careerRoles: ["Junior Python Developer", "Automation Scripting Associate", "Backend Trainee", "Data Science Foundation"],
    icon: "Code"
  }
];

export const courseCategories = [
  "All",
  "Popular",
  "Web & Software",
  "Data & AI",
  "Design & Multimedia",
  "Accounting & Finance",
  "Engineering & CAD",
  "Foundations"
] as const;
