export const journeyCategories = {
  education: { label: "Education", color: "#8abaff", rgb: [0.54, 0.73, 1] },
  research: { label: "Research", color: "#c7aaff", rgb: [0.78, 0.67, 1] },
  conferences: { label: "Conferences", color: "#ffd18a", rgb: [1, 0.82, 0.54] },
} as const;

export type JourneyCategory = keyof typeof journeyCategories;
export type JourneyFilter = "all" | JourneyCategory;

export type ResearchLocation = {
  id: string;
  name: string;
  city: string;
  shortCity: string;
  dates: string;
  year: string;
  category: JourneyCategory;
  coordinates: [latitude: number, longitude: number];
  chapter: string;
  summary: string;
  logo?: string;
  photo?: { src: string; alt: string };
  link?: { href: string; label: string };
};

export const researchLocations: ResearchLocation[] = [
  {
    id: "port-harcourt",
    name: "Jesuit Memorial College",
    city: "Port Harcourt, Nigeria",
    shortCity: "Port Harcourt",
    dates: "2018–2024",
    year: "2018",
    category: "education",
    coordinates: [4.8156, 7.0498],
    chapter: "Where it all began",
    summary: "Jesuit Memorial College was the foundation of my academic journey. It’s where my curiosity grew and where I began to understand what I wanted to learn next.",
    link: { href: "#about", label: "Read about my background" },
  },
  {
    id: "buffalo",
    name: "Canisius University",
    city: "Buffalo, New York",
    shortCity: "Buffalo",
    dates: "2024–Present",
    year: "2024",
    category: "education",
    coordinates: [42.926, -78.853],
    chapter: "A new chapter",
    summary: "I moved to Buffalo to study computer science and develop my interests in software engineering, artificial intelligence, and research.",
    logo: "/canisius.svg",
    link: { href: "#education", label: "See my education" },
  },
  {
    id: "chicago",
    name: "NSBE 2025",
    city: "Chicago, Illinois",
    shortCity: "Chicago",
    dates: "Mar. 5–9, 2025",
    year: "2025",
    category: "conferences",
    coordinates: [41.8781, -87.6298],
    chapter: "Meeting the engineering community",
    summary: "At the National Society of Black Engineers Annual Convention, I built my professional network and learned more about career paths across engineering and technology.",
    link: { href: "https://annualreport25.nsbe.org/events/", label: "See the convention recap" },
  },
  {
    id: "providence",
    name: "Google Research",
    city: "Providence, Rhode Island",
    shortCity: "Providence",
    dates: "Jan.–Apr. 2026",
    year: "2026",
    category: "research",
    coordinates: [41.827, -71.402],
    chapter: "Exploring artificial intelligence",
    summary: "As a Google Research intern working with Brown University, I used machine learning to study cardiovascular disease prediction.",
    logo: "/google-research.png",
    link: { href: "/research/brown-university", label: "Read the cardiovascular study" },
  },
  {
    id: "baltimore",
    name: "NSBE 2026",
    city: "Baltimore, Maryland",
    shortCity: "Baltimore",
    dates: "Mar. 18–22, 2026",
    year: "2026",
    category: "conferences",
    coordinates: [39.2904, -76.6122],
    chapter: "Returning to NSBE",
    summary: "I returned to the National Society of Black Engineers Annual Convention to meet more people in engineering, engage with industry, and continue developing professionally.",
    link: { href: "https://nsbe.org/event/2026-annual-convention/", label: "See the Baltimore convention" },
  },
  {
    id: "newport-news",
    name: "Thomas Jefferson National Accelerator Facility",
    city: "Newport News, Virginia",
    shortCity: "Newport News",
    dates: "Jun. 2026–Present",
    year: "2026",
    category: "research",
    coordinates: [37.094, -76.482],
    chapter: "Science meets computing",
    summary: "At Jefferson Lab, I apply machine learning to computational physics. I’m adapting OmniFold to study how detector effects change measurements of particle production.",
    logo: "/jlab.png",
    link: { href: "/research/jefferson-lab", label: "Read the Jefferson Lab study" },
  },
  {
    id: "houston",
    name: "AfroTech 2026",
    city: "Houston, Texas",
    shortCity: "Houston",
    dates: "Nov. 2–6, 2026",
    year: "2026",
    category: "conferences",
    coordinates: [29.7604, -95.3698],
    chapter: "Building connections",
    summary: "I represented Canisius University at AfroTech, where I connected with technology professionals and explored career opportunities across the industry.",
    link: { href: "https://afrotech.com/is-afrotech-worth-it-first-timers-guide", label: "See the AfroTech conference guide" },
  },
];

export const journeyRoutes = researchLocations.slice(1).map((to, index) => ({
  from: researchLocations[index],
  to,
}));
