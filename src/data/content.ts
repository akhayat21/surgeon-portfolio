// ─────────────────────────────────────────────────────────────────────────
// Portfolio content. Everything a visitor reads lives here so it is trivial
// to swap in real details later. Replace these placeholders with the real
// surgeon's information.
// ─────────────────────────────────────────────────────────────────────────

export interface Profile {
  firstName: string;
  lastName: string;
  credentials: string;
  title: string;
  tagline: string;
  location: string;
  email: string;
  bio: string[];
  specialties: string[];
}

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export interface Paper {
  title: string;
  journal: string;
  year: number;
  type: "Original Research" | "Review" | "Clinical Trial" | "Editorial";
  topic: string;
  citations: number;
  doi: string;
  summary: string;
}

export interface Activity {
  year: number;
  role: string;
  title: string;
  venue: string;
  location: string;
}

export interface Award {
  year: number;
  name: string;
  organization: string;
  note: string;
}

export const profile: Profile = {
  firstName: "Eleanor",
  lastName: "Voss",
  credentials: "MD, PhD, FACS",
  title: "Cardiothoracic & Transplant Surgeon",
  tagline:
    "Pioneering minimally invasive cardiac surgery and regenerative medicine — translating bench research into outcomes that give patients more years, and better ones.",
  location: "Meridian Heart Institute · Boston, MA",
  email: "e.voss@meridianheart.org",
  bio: [
    "Dr. Eleanor Voss is a cardiothoracic and transplant surgeon whose practice sits at the intersection of precision surgery and regenerative science. Over eighteen years she has performed more than three thousand procedures, with a particular focus on minimally invasive valve repair, heart and lung transplantation, and complex aortic reconstruction.",
    "Alongside her clinical work she directs the Voss Laboratory for Cardiac Tissue Engineering, where her team develops bioengineered grafts and decellularized scaffolds aimed at repairing — and one day regrowing — damaged myocardium. Her research has been published across the world's leading medical journals and has reshaped how surgeons approach the failing heart.",
  ],
  specialties: [
    "Minimally Invasive Cardiac Surgery",
    "Heart & Lung Transplantation",
    "Complex Aortic Reconstruction",
    "Regenerative Cardiac Tissue Engineering",
    "Robotic-Assisted Valve Repair",
    "Mechanical Circulatory Support",
  ],
};

export const stats: Stat[] = [
  { value: 18, suffix: "+", label: "Years in practice" },
  { value: 3200, suffix: "+", label: "Surgeries performed" },
  { value: 64, suffix: "", label: "Peer-reviewed papers" },
  { value: 12, suffix: "", label: "International awards" },
];

export const papers: Paper[] = [
  {
    title:
      "Bioengineered Vascular Grafts for Coronary Revascularization: A Five-Year Cohort",
    journal: "New England Journal of Medicine",
    year: 2024,
    type: "Clinical Trial",
    topic: "Regenerative",
    citations: 214,
    doi: "10.1056/NEJMoa2401xxx",
    summary:
      "A prospective cohort demonstrating durable patency of tissue-engineered conduits in coronary bypass, with patency rates rivaling autologous grafts at five years.",
  },
  {
    title:
      "Decellularized Myocardial Scaffolds Seeded with iPSC-Derived Cardiomyocytes",
    journal: "Nature Biomedical Engineering",
    year: 2023,
    type: "Original Research",
    topic: "Regenerative",
    citations: 187,
    doi: "10.1038/s41551-023-xxxxx",
    summary:
      "Functional re-endothelialization of decellularized cardiac scaffolds, restoring contractile activity in a large-animal infarct model.",
  },
  {
    title: "Minimally Invasive Mitral Valve Repair: Ten-Year Outcomes",
    journal: "Journal of Thoracic and Cardiovascular Surgery",
    year: 2023,
    type: "Original Research",
    topic: "Surgery",
    citations: 142,
    doi: "10.1016/j.jtcvs.2023.xxxxx",
    summary:
      "Long-term durability and quality-of-life data favoring a right mini-thoracotomy approach over conventional sternotomy in degenerative mitral disease.",
  },
  {
    title: "Ex Vivo Lung Perfusion in Marginal Donor Organs",
    journal: "The Lancet Respiratory Medicine",
    year: 2022,
    type: "Clinical Trial",
    topic: "Transplant",
    citations: 168,
    doi: "10.1016/S2213-2600(22)xxxxx",
    summary:
      "Normothermic perfusion expanded the usable donor pool by 31% without compromising one-year graft survival.",
  },
  {
    title: "Robotic-Assisted Aortic Root Replacement: Technical Considerations",
    journal: "The Annals of Thoracic Surgery",
    year: 2022,
    type: "Review",
    topic: "Surgery",
    citations: 96,
    doi: "10.1016/j.athoracsur.2022.xxxxx",
    summary:
      "A step-by-step framework for robotic aortic root surgery, including cannulation strategy, cross-clamp logistics, and learning-curve analysis.",
  },
  {
    title: "Machine Learning Risk Stratification in Cardiac Surgery",
    journal: "Circulation",
    year: 2021,
    type: "Original Research",
    topic: "Data Science",
    citations: 233,
    doi: "10.1161/CIRCULATIONAHA.121.xxxxx",
    summary:
      "A gradient-boosted model outperforming the EuroSCORE II in predicting 30-day mortality across a multicenter registry of 48,000 operations.",
  },
  {
    title: "Regenerative Patch Therapy Following Myocardial Infarction",
    journal: "Nature Medicine",
    year: 2021,
    type: "Original Research",
    topic: "Regenerative",
    citations: 201,
    doi: "10.1038/s41591-021-xxxxx",
    summary:
      "An epicardial patch delivering growth factors improved ejection fraction and limited adverse remodeling in a first-in-human safety study.",
  },
  {
    title: "Hybrid Coronary Revascularization: A Systematic Review",
    journal: "European Heart Journal",
    year: 2020,
    type: "Review",
    topic: "Surgery",
    citations: 159,
    doi: "10.1093/eurheartj/ehaa-xxxxx",
    summary:
      "Pooled analysis of 27 studies showing reduced length of stay and comparable MACE when combining minimally invasive bypass with PCI.",
  },
  {
    title: "3D-Printed Patient-Specific Valve Models for Surgical Planning",
    journal: "JAMA Surgery",
    year: 2020,
    type: "Original Research",
    topic: "Data Science",
    citations: 118,
    doi: "10.1001/jamasurg.2020.xxxxx",
    summary:
      "Pre-operative rehearsal on printed anatomy reduced cross-clamp time and improved annular sizing accuracy in complex valve cases.",
  },
];

export const activities: Activity[] = [
  {
    year: 2024,
    role: "Keynote",
    title: "The Future of Regenerative Cardiac Surgery",
    venue: "American Heart Association · Scientific Sessions",
    location: "Chicago, USA",
  },
  {
    year: 2024,
    role: "Invited Faculty",
    title: "Masterclass in Minimally Invasive Valve Repair",
    venue: "European Association for Cardio-Thoracic Surgery",
    location: "Lisbon, Portugal",
  },
  {
    year: 2023,
    role: "Live Surgery",
    title: "Robotic Mitral Repair — Broadcast Theatre",
    venue: "Transcatheter Cardiovascular Therapeutics (TCT)",
    location: "San Francisco, USA",
  },
  {
    year: 2023,
    role: "Panelist",
    title: "Ethics of Engineered Organs",
    venue: "World Congress of Cardiology",
    location: "Dubai, UAE",
  },
  {
    year: 2022,
    role: "Visiting Professor",
    title: "Cardiac Tissue Engineering Lecture Series",
    venue: "Karolinska Institutet",
    location: "Stockholm, Sweden",
  },
  {
    year: 2021,
    role: "TEDx Speaker",
    title: "Growing a New Heart",
    venue: "TEDx Boston",
    location: "Boston, USA",
  },
];

export const awards: Award[] = [
  {
    year: 2024,
    name: "Distinguished Service Award",
    organization: "American College of Surgeons",
    note: "For sustained contributions to cardiothoracic surgical science.",
  },
  {
    year: 2023,
    name: "Award for Clinical Excellence",
    organization: "The Lancet",
    note: "Recognizing the five-year bioengineered graft cohort study.",
  },
  {
    year: 2022,
    name: "MERIT Award",
    organization: "National Institutes of Health",
    note: "Long-term funding for cardiac regeneration research.",
  },
  {
    year: 2021,
    name: "Innovation Prize",
    organization: "Society of Thoracic Surgeons",
    note: "For advances in robotic-assisted aortic surgery.",
  },
  {
    year: 2020,
    name: "Gold Medal",
    organization: "European Society of Cardiology",
    note: "Highest honor for translational cardiovascular research.",
  },
  {
    year: 2019,
    name: "Rising Star in Surgery",
    organization: "Association of Academic Surgeons",
    note: "Early-career recognition for surgical innovation.",
  },
];
