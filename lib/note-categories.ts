export interface NoteAttachmentItem {
  id?: string;
  fileId: string;
  fileName: string;
  fileSize?: number;
  mimeType?: string;
  order?: number;
}

export const CUSTOM_NOTE_CATEGORY = "__CUSTOM__";

export const NOTE_FILE_ACCEPT =
  ".md,.markdown,.txt,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.py,.ipynb,.sql,.json,.zip,.rar,.png,.jpg,.jpeg,.webp";

const COURSE_CATEGORY_MAP: Record<string, string[]> = {
  "data-science": [
    "Python",
    "NumPy",
    "Pandas",
    "Matplotlib",
    "Seaborn",
    "SQL",
    "Statistics",
    "Machine Learning",
    "Deep Learning",
    "Excel",
    "Power BI",
    "General",
  ],
  "data-analytics": [
    "Excel",
    "SQL",
    "Power BI",
    "Python",
    "Pandas",
    "NumPy",
    "Matplotlib",
    "Statistics",
    "Tableau",
    "Case Studies",
    "General",
  ],
  "python-programming": [
    "Python Basics",
    "Functions & OOP",
    "File Handling",
    "NumPy",
    "Pandas",
    "Matplotlib",
    "Projects",
    "Practice Tasks",
    "General",
  ],
  "artificial-intelligence": [
    "Python",
    "NumPy",
    "Pandas",
    "Machine Learning",
    "Deep Learning",
    "NLP",
    "Generative AI",
    "Prompt Engineering",
    "General",
  ],
  "ai-powered-development-automation": [
    "Claude / Claude Code",
    "OpenAI / Codex",
    "ChatGPT",
    "Antigravity / Gemini",
    "MCP & Agents",
    "n8n Automation",
    "Next.js / Web Apps",
    "Supabase / Git",
    "Prompting",
    "General",
  ],
  "graphic-design": [
    "Photoshop",
    "CorelDRAW",
    "Illustrator",
    "InDesign",
    "Canva",
    "Logo & Branding",
    "Color & Typography",
    "Print & Packaging",
    "General",
  ],
  "video-editing": [
    "Premiere Pro",
    "After Effects",
    "CapCut / Reels",
    "Motion Graphics",
    "Color Grading",
    "Audio Editing",
    "Photoshop",
    "Transitions & VFX",
    "General",
  ],
  "ui-ux-design": [
    "Figma",
    "Wireframing",
    "Prototyping",
    "Design System",
    "UX Research",
    "Typography & Color",
    "General",
  ],
  "3d-designing": [
    "Blender",
    "3ds Max",
    "Modeling",
    "Texturing",
    "Lighting & Render",
    "Animation",
    "General",
  ],
  "web-design": [
    "HTML",
    "CSS",
    "Bootstrap / Tailwind",
    "JavaScript",
    "Responsive Design",
    "Figma",
    "General",
  ],
  "web-development": [
    "HTML / CSS",
    "JavaScript",
    "React",
    "Next.js",
    "Node.js",
    "Database / SQL",
    "Git & Deployment",
    "General",
  ],
  "full-stack-development": [
    "HTML / CSS",
    "JavaScript / TS",
    "React / Next.js",
    "Node / Express",
    "MongoDB / SQL",
    "APIs & Auth",
    "Git & Deployment",
    "General",
  ],
  "digital-marketing": [
    "SEO",
    "Google Ads",
    "Meta Ads",
    "Social Media",
    "Content & Copywriting",
    "Analytics",
    "Canva / Creatives",
    "General",
  ],
  "advanced-excel": [
    "Formulas & Functions",
    "Pivot Tables",
    "Charts & Dashboards",
    "Power Query",
    "Macros / VBA",
    "Data Cleaning",
    "General",
  ],
  "tally-erp-gst": [
    "Tally Prime",
    "Ledger & Vouchers",
    "GST Returns",
    "Inventory",
    "Payroll / TDS",
    "Reporting",
    "General",
  ],
  "basic-computer": [
    "MS Word",
    "MS Excel",
    "PowerPoint",
    "Windows & Files",
    "Internet & Email",
    "Typing",
    "General",
  ],
  "autocad": [
    "2D Drafting",
    "3D Modeling",
    "Layers & Blocks",
    "Dimensions & Print",
    "Floor Plans",
    "General",
  ],
  "architecture": [
    "AutoCAD",
    "SketchUp",
    "Revit",
    "3ds Max",
    "Floor Plans",
    "Rendering",
    "General",
  ],
  "cyber-security": [
    "Networking",
    "Linux Basics",
    "Ethical Hacking",
    "Web Security",
    "Tools & Labs",
    "General",
  ],
  "cnc-design": [
    "CorelDRAW",
    "ArtCAM",
    "AutoCAD",
    "Toolpaths",
    "2D / 3D Carving",
    "General",
  ],
};

const DEFAULT_CATEGORIES = [
  "Python",
  "Excel",
  "Photoshop",
  "CorelDRAW",
  "Theory",
  "Practice Sheet",
  "Cheat Sheet",
  "General",
];

export function getNoteCategoryPresets(courseSlug: string): string[] {
  const key = (courseSlug || "").trim().toLowerCase();
  if (COURSE_CATEGORY_MAP[key]) {
    return COURSE_CATEGORY_MAP[key];
  }
  return DEFAULT_CATEGORIES;
}

export function normalizeNoteAttachments(note: {
  attachmentId?: string | null;
  attachmentName?: string | null;
  attachments?: NoteAttachmentItem[] | null;
}): NoteAttachmentItem[] {
  const result: NoteAttachmentItem[] = [];
  const seen = new Set<string>();

  if (Array.isArray(note.attachments)) {
    for (const att of note.attachments) {
      if (att?.fileId && !seen.has(att.fileId)) {
        seen.add(att.fileId);
        result.push({
          id: att.id,
          fileId: att.fileId,
          fileName: att.fileName || "attachment",
          fileSize: att.fileSize ?? 0,
          mimeType: att.mimeType || "application/octet-stream",
          order: att.order ?? result.length,
        });
      }
    }
  }

  if (note.attachmentId && !seen.has(note.attachmentId)) {
    result.push({
      fileId: note.attachmentId,
      fileName: note.attachmentName || "Download Notes",
      fileSize: 0,
      mimeType: "application/octet-stream",
      order: result.length,
    });
  }

  return result;
}

export function getFileBadge(fileName: string): {
  ext: string;
  className: string;
} {
  const lower = (fileName || "").toLowerCase();
  const idx = lower.lastIndexOf(".");
  const ext = idx >= 0 ? lower.slice(idx + 1).toUpperCase() : "FILE";

  if (ext === "MD" || ext === "MARKDOWN") {
    return {
      ext: "MD",
      className: "bg-indigo-50 text-indigo-700 border-indigo-200",
    };
  }
  if (ext === "TXT") {
    return {
      ext: "TXT",
      className: "bg-slate-100 text-slate-700 border-slate-300",
    };
  }
  if (ext === "PDF") {
    return {
      ext: "PDF",
      className: "bg-red-50 text-red-700 border-red-200",
    };
  }
  if (ext === "PY" || ext === "IPYNB") {
    return {
      ext,
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (ext === "CSV" || ext === "XLS" || ext === "XLSX") {
    return {
      ext,
      className: "bg-green-50 text-green-700 border-green-200",
    };
  }
  if (ext === "SQL" || ext === "JSON") {
    return {
      ext,
      className: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  if (ext === "ZIP" || ext === "RAR") {
    return {
      ext,
      className: "bg-purple-50 text-purple-700 border-purple-200",
    };
  }
  return {
    ext: ext.slice(0, 4) || "FILE",
    className: "bg-[#fcf9f0] text-[#8c6a0f] border-[#c59b27]/30",
  };
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function inferNoteMimeType(fileName: string, browserMime?: string): string {
  if (browserMime && browserMime !== "application/octet-stream") {
    return browserMime;
  }
  const lower = (fileName || "").toLowerCase();
  if (lower.endsWith(".md") || lower.endsWith(".markdown")) return "text/markdown; charset=utf-8";
  if (lower.endsWith(".txt")) return "text/plain; charset=utf-8";
  if (lower.endsWith(".csv")) return "text/csv; charset=utf-8";
  if (lower.endsWith(".py")) return "text/x-python; charset=utf-8";
  if (lower.endsWith(".sql")) return "application/sql; charset=utf-8";
  if (lower.endsWith(".json") || lower.endsWith(".ipynb")) return "application/json; charset=utf-8";
  if (lower.endsWith(".pdf")) return "application/pdf";
  return browserMime || "application/octet-stream";
}
