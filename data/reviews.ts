export interface Review {
  id: string;
  name: string;
  role: string;
  course: string;
  rating: number;
  time: string;
  content: string;
  initial: string;
}

export const reviewsData: Review[] = [
  {
    id: "1",
    name: "Lokesh Bhatt",
    role: "Verified Student",
    course: "Data Analyst",
    rating: 5,
    time: "2 weeks ago",
    content: "Best coaching center in Sikar for Digital marketing, Data science, Data Analyst, UI/UX and web development. Sir explains every single concept in detail with practical hands-on tasks.",
    initial: "L"
  },
  {
    id: "2",
    name: "Sharma ji",
    role: "Alumni · Graphic Designer, Jaipur",
    course: "Graphic Design",
    rating: 5,
    time: "1 month ago",
    content: "I am an ex-student of SRS. Very good quality and supportive behaviour from teachers. Now I am working as a graphic designer in Jaipur! Best decision to join here.",
    initial: "S"
  },
  {
    id: "3",
    name: "Keshav Kumawat",
    role: "Verified Student",
    course: "Tally Prime with GST",
    rating: 5,
    time: "3 weeks ago",
    content: "Tally with GST seekhi. Pehle mujhe kuch nahi aata tha, ab main apni shop ka poora hisab khud rakhta hoon. Certificate bhi mila jo instantly online verify ho gaya.",
    initial: "K"
  },
  {
    id: "4",
    name: "Pooja Saini",
    role: "Verified Student",
    course: "Web Development",
    rating: 5,
    time: "1 month ago",
    content: "Classes are 100% practical with personal attention. Every student gets a dedicated PC and faculties clear all doubts immediately.",
    initial: "P"
  },
  {
    id: "5",
    name: "Amit Verma",
    role: "Working Professional",
    course: "Advanced Excel & MIS",
    rating: 5,
    time: "2 months ago",
    content: "Best computer institute in Sakpura Mohlla, Sikar. Learned corporate VLOOKUP, XLOOKUP, Pivot Tables and Power Query which improved my office speed tremendously.",
    initial: "A"
  }
];
