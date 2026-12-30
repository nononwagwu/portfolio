export type Player = {
  id: string; label: string; number: number; position: string; x: number; z: number;
  category: string; description: string; role: string; detail: string; image?: string;
  href: string; action: string; status?: string;
};

export const players: Player[] = [
  { id:"doorcheck", label:"DoorCheck", number:9, position:"LW", x:-22,z:-32, category:"Engineering", description:"An offline doorway assistant designed to warn people before they leave essential items behind.", role:"Software development", detail:"ESP32-C3 · C++ · BLE", href:"https://github.com/nononwagwu/DoorCheck", action:"View repository", status:"In development" },
  { id:"auditai", label:"AuditAI", number:10, position:"ST", x:0,z:-32, category:"Engineering", description:"A full-stack financial review platform for identifying potentially risky transactions and explaining audit findings.", role:"Full-stack engineering", detail:"FastAPI · React · Python · SQLite", image:"/auditai.png", href:"https://github.com/nononwagwu/AuditAI", action:"View GitHub" },
  { id:"igbo", label:"Igbo2Learn", number:11, position:"RW", x:22,z:-32, category:"Engineering", description:"An interactive platform for learning Igbo through lessons, quizzes, proverbs and progress tracking.", role:"Software development", detail:"Interactive language learning", image:"/igbo2learn.png", href:"https://github.com/nononwagwu/igbo2learn", action:"View GitHub" },
  { id:"jlab", label:"Jefferson Lab", number:8, position:"CM", x:-22,z:-9, category:"Research", description:"Exploring event-by-event machine learning and detector effects in particle physics using OmniFold and CLAS12 data.", role:"Machine learning research", detail:"Python · ROOT · OmniFold", image:"/particle-tracks.webp", href:"https://github.com/nononwagwu/unbinned_unfolding", action:"View GitHub" },
  { id:"brown", label:"Brown", number:6, position:"CM", x:0,z:-9, category:"Research", description:"Comparing cardiovascular classification models and understanding how evaluation choices affect interpretation.", role:"Research · exploreCSR", detail:"Model evaluation · scikit-learn", image:"/heart-disease.png", href:"https://github.com/nononwagwu/Heart_disease-ml", action:"View GitHub" },
  { id:"ai4all", label:"AI4ALL", number:7, position:"CM", x:22,z:-9, category:"Research", description:"Built StockLens with a team to benchmark financial prediction models and communicate results through an interactive dashboard.", role:"AI4ALL Ignite fellow", detail:"Machine learning · Streamlit", image:"/StockLens.png", href:"https://github.com/nononwagwu/StockLens", action:"View GitHub" },
  { id:"canisius", label:"Canisius", number:4, position:"CB", x:-8.5,z:16, category:"Education", description:"Studying computer science at Canisius University in Buffalo, New York.", role:"B.S. Computer Science", detail:"2024–present", image:"/canisius.svg", href:"#education", action:"View education" },
  { id:"skills", label:"Tech Stack", number:5, position:"LB", x:-25,z:16, category:"Engineering", description:"Building across backend engineering, machine learning, scientific computing and full-stack software.", role:"Software engineering", detail:"Python · C++ · Java · React · SQL", href:"#skills", action:"Explore skills" },
  { id:"jesuit", label:"Jesuit", number:3, position:"CB", x:8.5,z:16, category:"Education", description:"Jesuit Memorial College in Port Harcourt was the foundation of my academic journey before university in the United States.", role:"Jesuit Memorial College · Secondary education", detail:"Port Harcourt, Nigeria · 2018–2024", href:"#education", action:"View education" },
  { id:"nsbe", label:"Leadership", number:2, position:"RB", x:25,z:16, category:"Leadership", description:"Leading the Canisius NSBE chapter and supporting fellow students through computer science and mathematics tutoring and peer mentoring.", role:"NSBE chapter president · Tutor", detail:"Leadership · Teaching · Peer mentoring", href:"#education", action:"View leadership" },
  { id:"about", label:"About Me", number:1, position:"GK", x:0,z:38, category:"Profile", description:"From Port Harcourt, Nigeria to Buffalo, New York: exploring how software, research and engineering can solve real problems.", role:"Nnonye Nwagwu", detail:"Computer science · SWE · AI/ML", image:"/me.png", href:"#contact", action:"View player profile" },
];

export const formationGroups = [
  {label:"Projects", position:"Attack", count:3, z:-32, indices:[0,1,2]},
  {label:"Experience", position:"Midfield", count:3, z:-9, indices:[3,4,5]},
  {label:"Education & foundation", position:"Defence", count:4, z:16, indices:[6,7,8,9]},
  {label:"About me", position:"Goalkeeper", count:1, z:38, indices:[10]},
] as const;

export type BallPass = { id:number; from:number; to:number|null; duration:number; };
export const groupOfPlayer=(i:number)=>i<3?0:i<6?1:i<10?2:3;
