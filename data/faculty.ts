export interface Faculty {
  id: string;
  name: string;
  badge: "Founder" | "Mentor" | "Faculty" | "Senior Faculty";
  role: string;
  skills: string[];
  experience: string;
  students: string;
  avatar: string;
  initial: string;
  quote: string;
}

export const facultyData: Faculty[] = [
  {
    id: "nitesh",
    name: "Nitesh Choudhary",
    badge: "Founder",
    role: "Founder & Management Head",
    skills: ["Student Counselling", "Institute Leadership", "Career Guidance", "Academic Management"],
    experience: "6+ Years Experience",
    students: "2,000+ Students Guided",
    avatar: "/trainers/nitesh.webp",
    initial: "N",
    quote: "Sahi guidance aur practical direction hi students ko successful career tak pahunchati hai."
  },
  {
    id: "munesh",
    name: "Munesh Jangir",
    badge: "Faculty",
    role: "Creative Design & Multimedia Mentor",
    skills: ["Graphic Designing", "Video Editing", "UI/UX Design", "AutoCAD", "3D Designing", "Architecture"],
    experience: "8+ Years Creative Experience",
    students: "1,200+ Mentored",
    avatar: "/trainers/munesh.webp",
    initial: "M",
    quote: "Creative skills aur practical software knowledge hi students ko industry-ready banate hain."
  },
  {
    id: "naveen",
    name: "Er. Naveen Kumawat",
    badge: "Faculty",
    role: "Digital Marketing & Data Technology Trainer",
    skills: ["Digital Marketing", "Advanced Excel", "Data Science", "Data Analytics", "Web Designing"],
    experience: "4+ Years Professional Experience",
    students: "1,000+ Certified",
    avatar: "/trainers/naveen.webp",
    initial: "N",
    quote: "Practical skills aur real-world projects hi students ko future-ready banate hain."
  },
  {
    id: "vikas",
    name: "Vikas Choudhary",
    badge: "Mentor",
    role: "Junior Graphic Designer & Trainer",
    skills: ["Adobe Photoshop", "CorelDRAW", "Canva Pro", "Social Media Creatives", "Basic UI/UX"],
    experience: "2+ Years Design Experience",
    students: "500+ Mentored",
    avatar: "/trainers/vikas.webp",
    initial: "V",
    quote: "Design sirf visuals nahi, ek communication hai. Practical practice se hi creativity nikhar kar aati hai."
  },
  {
    id: "sunita",
    name: "Sunita Choudhary",
    badge: "Mentor",
    role: "Counselor & Soft Skills Trainer",
    skills: ["Effective Communication", "Interview Preparation", "Resume Building", "Career Counseling", "Personality Development"],
    experience: "3+ Years Counseling Experience",
    students: "700+ Mentored",
    avatar: "/trainers/sunita.webp",
    initial: "S",
    quote: "Personality development, clear communication aur confidence se hi interview mein selection guaranteed hota hai."
  },
  {
    id: "kapil",
    name: "Kapil Sir",
    badge: "Senior Faculty",
    role: "Relationship Manager & Senior Faculty",
    skills: ["Student Relationship Management", "Career Counseling", "Student Guidance", "Communication Skills", "Academic Mentoring"],
    experience: "10+ Years Experience",
    students: "1,500+ Mentored",
    avatar: "/trainers/kapil.webp",
    initial: "K",
    quote: "Students ki growth, right guidance aur practical learning hi ek successful career ki foundation hai."
  }
];
