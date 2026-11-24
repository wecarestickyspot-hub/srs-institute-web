export interface FAQItem {
  q: string;
  a: string;
  category: "Certificates" | "Admissions" | "Classes" | "Placements";
}

export const faqsData: FAQItem[] = [
  {
    category: "Certificates",
    q: "Kya certificate genuine hoga? Isko online verify kaise karein?",
    a: "Haan, bilkul authentic aur industry-recognized certificate milta hai. Har certificate par ek unique Certificate ID hoti hai jise koi bhi employer, college ya parent hamari official website par jakar instant online verify kar sakta hai."
  },
  {
    category: "Placements",
    q: "Course complete hone ke baad placement assistance milti hai?",
    a: "Haan, SRS Computer Institute complete placement assistance provide karta hai. Isme professional resume preparation, mock interviews, portfolio creation aur Jaipur, Sikar evam Rajasthan ke leading IT & business firms mein direct interview referrals shamil hain."
  },
  {
    category: "Classes",
    q: "Classes kitni practical hoti hain aur batch timings kya hain?",
    a: "Hamari classes 80% practical hands-on aur 20% conceptual framework par based hoti hain. Har student ko lab mein individual computer system provide kiya jata hai. Batches subah 9:00 AM se sham 7:00 PM tak regular aur weekend slots mein available hain."
  },
  {
    category: "Admissions",
    q: "Fees kitni hai aur kya installment facility available hai?",
    a: "Fees course aur duration ke mutabik transparent aur pocket-friendly hai. Sabhi lambe courses ke liye easy installment (EMI) facility available hai bina kisi extra interest ke. Detailed fees structure ke liye aap campus visit kar sakte hain ya helpline (+91 9057683380) par call kar sakte hain."
  },
  {
    category: "Admissions",
    q: "Kya admission se pehle Free Demo Class le sakte hain?",
    a: "Haan! Hum har student ko 2 din ki Free Demo Class lene ke liye encourage karte hain taaki aap teaching quality, faculty expertise aur practical lab environment ko khud experience kar sakein."
  },
  {
    category: "Classes",
    q: "Agar koi class miss ho jaye to backup class milti hai?",
    a: "Haan, agar kisi zaroori kaam se aapki class chhoot jati hai to dedicated faculty backup session conduct karti hai taaki aapka koi bhi topic chhoota na rahe."
  }
];
