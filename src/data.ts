import type {
  AcademicAppointment,
  AcademicService,
  Education,
  ResearchProject,
  Entry,
} from "./models";
export const amu =
  "https://www.amu.ac.in/faculty/computer-science/shafiqul-abidin";
export const email = "s.abidin.cs@amu.ac.in";
export const menu: Record<string, string[]> = {
  Home: [],
  About: ["about", "journey", "profiles", "gallery", "cv"],
  Research: ["research", "impact", "projects", "supervision"],
  Publications: ["publications", "books"],
  Innovation: ["patents", "network"],
  Teaching: ["teaching", "supervision"],
  "Academic Service": [
    "service",
    "editorial",
    "conferences",
    "awards",
    "memberships",
  ],
  Contact: [],
};
export const titles: Record<string, string> = {
  index: "Home",
  about: "About Dr. Abidin",
  journey: "Academic journey",
  profiles: "Academic profiles",
  gallery: "Photo gallery",
  cv: "Academic CV",
  research: "Research areas",
  impact: "Research impact",
  projects: "Funded research projects",
  supervision: "Research supervision",
  publications: "Publications",
  books: "Books & book chapters",
  patents: "Patents & intellectual property",
  network: "Wireless sensor network",
  teaching: "Teaching",
  service: "Academic leadership",
  editorial: "Editorial & reviewing activities",
  conferences: "Conferences & workshops",
  awards: "Awards & recognition",
  memberships: "Professional memberships",
  contact: "Connect for research and academic collaboration",
};
export const bio =
  "Dr. Shafiqul Abidin is an Associate Professor in the Department of Computer Science at Aligarh Muslim University. His work spans wireless sensor networks, network security, the Internet of Things, blockchain and data mining. Recent collaborations explore how machine learning models can explain predictions in healthcare and education.";
export const education: Education[] = [
  ["2014 · Ph.D. in Information Technology", "B. R. Ambedkar University"],
  [
    "2006 · M.Tech. in Information Technology",
    "Institute of Advanced Studies in Education, deemed university",
  ],
  ["1992 · Master of Computer Applications", "Aligarh Muslim University"],
  ["1989 · B.Sc. (Honours) in Physics", "Jamia Millia Islamia"],
];
export const career: AcademicAppointment[] = [
  [
    "December 2020 – present · Aligarh Muslim University",
    "Associate Professor, Department of Computer Science, Aligarh, Uttar Pradesh.",
  ],
  [
    "Earlier appointments · Delhi and Uttar Pradesh",
    "Professor and Head of Information Technology for over five years at institutions affiliated with Guru Gobind Singh Indraprastha University. His academic experience also includes institutions affiliated with Dr. A. P. J. Abdul Kalam Technical University. A 2020 filing identifies him as Professor of IT at HMR Institute of Technology and Management, Delhi.",
  ],
  [
    "International appointments · Oman and Saudi Arabia",
    "College of Technology, Ministry of Manpower, Sultanate of Oman, and an institute in Saudi Arabia described in his CV as Cambridge-affiliated.",
  ],
  [
    "Other professional experience · New Delhi and Noida",
    "Indian Institute of Mass Communication, New JNU Campus, and MelonSys Solutions. His previous roles include Software Project Consultant, Assistant Professor and Lecturer-cum-System Analyst. The CV groups these roles without individual dates.",
  ],
];
export const project: ResearchProject = {
  count: 5,
  budget: "₹3 crore+",
  sponsors: [
    "Ministry of Information and Broadcasting",
    "Ministry of Rural Development",
    "Ministry of Health",
    "World Bank / Rajiv Gandhi National Drinking Water Mission",
  ],
};
export const service: AcademicService[] = [
  [
    "Examinations · 2023–24 to 2025–26",
    "Assistant Superintendent of Examination, Department of Computer Science, AMU, for the 2023–24, 2024–25 and 2025–26 sessions.",
  ],
  [
    "Programme coordination",
    "Coordinator for the M.Sc. in Cyber Security and Digital Forensics at AMU.",
  ],
  [
    "Departmental committees · 2021",
    "Facilitator for Accreditation and Ranking. Member of the Lab Manual Up-gradation, Curriculum Review, Mentorship Programme, Career Counselling and Department Innovation committees.",
  ],
  [
    "Department leadership · Delhi",
    "Head of Information Technology for over five years at GGSIP University-affiliated institutions.",
  ],
];
export const domains: Record<string, Entry> = {
  Networks: [
    "Computer networks",
    "How do communication protocols and network architecture affect the security of wireless systems?",
  ],
  Sensors: [
    "Wireless sensor networks & RFID",
    "Sensor nodes work with limited power and bandwidth. This work examines authentication, clustering and secure communication.",
  ],
  IoT: [
    "Internet of Things",
    "Connected devices generate patterns of traffic that can help identify intrusions.",
  ],
  Blockchain: [
    "Blockchain technology",
    "Shared records offer a way to trace changes in distributed systems, including electronic healthcare records.",
  ],
  "Data mining": [
    "Data mining & data science",
    "Research on attributed networks combines information about individual nodes with the relationships between them to identify anomalies.",
  ],
  AI: [
    "Artificial intelligence & machine learning",
    "Prediction models combine multiple sources of evidence. Explainability methods help readers understand which features influence a decision.",
  ],
  Healthcare: [
    "Healthcare computing",
    "Recent work examines disease prediction in patient cohorts and the interpretation of fatty liver disease models.",
  ],
};
