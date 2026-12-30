type ResearchSection = {
  title: string;
  text: string;
};

type ResearchChart = {
  title: string;
  description: string;
  unit: string;
  data: { label: string; count: number }[];
};

export type ResearchStudy = {
  slug: string;
  organization: string;
  affiliation?: string;
  role?: string;
  teaser: string;
  title: string;
  field: string;
  status?: string;
  summary: string;
  sections: ResearchSection[];
  links: { label: string; href: string }[];
  chart?: ResearchChart;
};

const unfolding = "https://github.com/nononwagwu/unbinned_unfolding/tree/1dea909b88da7c7270c9f806acdae0036e36f384";
const heart = "https://github.com/nononwagwu/Heart_disease-ml/tree/1b56b53c60cf1d581464cbd9de13e856916d1894";
const stock = "https://github.com/nononwagwu/StockLens/tree/c2cc2d7f8d690a6474a2e130be1811b34cffcc28";

export const researchStudies: ResearchStudy[] = [
  {
    slug: "jefferson-lab",
    organization: "Jefferson Lab",
    teaser: "What can we recover from a distorted measurement?",
    title: "Particle Physics and Machine Learning",
    field: "Scientific machine learning",
    status: "Completed research experience",
    summary: "Adapting OmniFold to correct for detector effects in particle production measurements.",
    sections: [
      { title: "Research question", text: "Can event-by-event reweighting recover particle distributions distorted by detector effects while retaining relationships between measured variables?" },
      { title: "Methodology", text: "I adapted a neural-network OmniFold example locally before moving to CLAS12 data. The Gaussian example made it possible to practice iterative reweighting with a known reference distribution." },
      { title: "Data collection", text: "The detector-level and Monte Carlo inputs come from CLAS12 ROOT trees. In the public proton preprocessing example, I extracted momentum components from reconstructed and simulated events and saved the arrays for downstream analysis." },
      { title: "Analysis", text: "I used normalized histograms to compare total momentum and its three components in reconstructed and simulated protons. In the Gaussian demonstration I visualized the reweighted simulation alongside the reference distributions." },
      { title: "Findings", text: "The repository contains a local Gaussian unfolding figure and an initial ROOT preprocessing workflow. These artifacts document the method setup and early data checks. The public repository documents these initial method and preprocessing checks." },
      { title: "Limitations", text: "Gaussian closure is an initial validation step. Applying the method to physics data requires checking how well the simulation represents the detector response and quantifying uncertainty in the unfolded distributions." },
      { title: "Research communication", text: "The local example documents the environment and workflow. The Gaussian plot and ROOT scripts show collaborators how the demonstration was run and which checks were made on the particle inputs." },
    ],
    links: [
      { label: "Gaussian workflow and figure", href: unfolding + "/local_examples" },
      { label: "ROOT preprocessing source", href: unfolding + "/src/preprocess.py" },
    ],
  },
  {
    slug: "brown-university",
    organization: "Google Research",
    affiliation: "Brown University",
    role: "Research Intern",
    teaser: "Which mistakes matter when a model predicts risk?",
    title: "Cardiovascular Risk Prediction",
    field: "Applied machine learning",
    summary: "Comparing classification pipelines and examining trade-offs between evaluation metrics.",
    sections: [
      { title: "Research question", text: "How do classifiers trained on clinical attributes compare in identifying cases labeled with heart disease, and what trade-offs emerge when we look at precision and recall together?" },
      { title: "Methodology", text: "I built classification pipelines for logistic regression, support vector machines, random forest, and XGBoost. The public script uses a held-out split, scales the SVM inputs, and applies grid search to tune model configurations." },
      { title: "Data collection", text: "The public repository documents secondary analysis of UCI Heart Disease data and includes processed files from Cleveland, Hungary, Switzerland, and Long Beach VA. The chart below describes the bundled files. The training script references a separate heart.csv file." },
      { title: "Analysis", text: "The evaluation code compares accuracy, precision, recall, and F1 and includes plots of tuning effects and model-specific feature summaries. Precision and recall make different types of classification errors visible." },
      { title: "Findings", text: "The bundled UCI files contain 920 records. Cleveland and Hungary contribute 597 of those records, so the source files have uneven site representation. The public repository provides evaluation code and does not include a reproducible score table for the separate training file." },
      { title: "Limitations", text: "The public code leaves uncertainty about the composition of the model dataset and performance on unseen sites. Site-level validation and a documented missing-data analysis would make the comparison easier to interpret." },
      { title: "Research communication", text: "The script exports predictions and feature summaries and produces comparative plots, giving reviewers a way to inspect what the models predict and which features they use." },
    ],
    chart: {
      title: "Records in the bundled UCI files",
      description: "Counts are non-empty rows in the four processed files. They describe the public source files rather than the separate training dataset.",
      unit: "Records",
      data: [
        { label: "Cleveland", count: 303 },
        { label: "Hungary", count: 294 },
        { label: "Long Beach VA", count: 200 },
        { label: "Switzerland", count: 123 },
      ],
    },
    links: [
      { label: "Public code and source files", href: heart },
      { label: "Classification and evaluation script", href: heart + "/heart_logistic.py" },
    ],
  },
  {
    slug: "stocklens",
    organization: "AI4ALL",
    teaser: "How do you help someone interpret a prediction?",
    title: "StockLens",
    field: "Model evaluation and communication",
    summary: "Benchmarking regression models and building a dashboard for exploring company-level predictions.",
    sections: [
      { title: "Research question", text: "How well can historical financial indicators predict subsequent stock returns, and how can an interface help people inspect the resulting estimates and errors?" },
      { title: "Methodology", text: "The project documentation describes a five-fold benchmark against a linear regression baseline using mean absolute error. The published app uses a random forest trained on 2014–2017 inputs with median imputation and target outlier filtering." },
      { title: "Data collection", text: "The project uses secondary financial data from publicly traded U.S. companies. The bundled 2018 table provides company indicators, sector labels, and subsequent price variation for the dashboard view." },
      { title: "Analysis", text: "The app aligns the indicators with the saved model inputs and shows an estimate alongside the observed return and absolute error when available. It also displays contributions from the model for the selected company." },
      { title: "Findings", text: "The public 2018 file contains 4,392 rows across 11 sectors. Financial Services has the most rows and Communication Services has the fewest. The project documentation describes the benchmark, with no aggregate score table in the public repository." },
      { title: "Limitations", text: "Uneven sector coverage can hide differences in error. A future evaluation could use forward-in-time splits and inspect results by sector and company to test how well the model generalizes." },
      { title: "Research communication", text: "The team built a Streamlit dashboard where readers can choose a company, compare estimated and observed returns, and inspect the indicators behind a prediction." },
    ],
    chart: {
      title: "Sector coverage in the 2018 data",
      description: "Row counts from the Sector column in the CSV used by the dashboard.",
      unit: "Company rows",
      data: [
        { label: "Financial Services", count: 824 },
        { label: "Healthcare", count: 691 },
        { label: "Technology", count: 636 },
        { label: "Industrials", count: 574 },
        { label: "Consumer Cyclical", count: 506 },
        { label: "Basic Materials", count: 276 },
        { label: "Real Estate", count: 255 },
        { label: "Energy", count: 248 },
        { label: "Consumer Defensive", count: 191 },
        { label: "Utilities", count: 102 },
        { label: "Communication Services", count: 89 },
      ],
    },
    links: [
      { label: "StockLens dashboard", href: "https://stocklens-ai.streamlit.app/" },
      { label: "Project methods and source", href: stock },
      { label: "2018 data file", href: stock.replace("/tree/", "/blob/") + "/data/2018_Financial_Data.csv" },
    ],
  },
  {
    slug: "confready",
    organization: "ConfReady",
    teaser: "Where do people get stuck, and what do they need next?",
    title: "Qualitative User Experience Research",
    field: "User experience research",
    status: "In progress",
    summary: "An in-progress study. This case study outlines the proposed research approach.",
    sections: [
      { title: "Research question", text: "Where do people encounter friction as they use ConfReady, and what information or support would help them decide what to do next?" },
      { title: "Proposed methodology", text: "Pair semi-structured interviews about participants’ current workflows with a moderated walkthrough of a representative task. Ask participants to think aloud and use neutral follow-up questions to clarify what they expected at each step." },
      { title: "Planned data collection", text: "Recruit people who match the intended audience. With consent, capture task observations and de-identified notes about decisions, workarounds, and points of confusion." },
      { title: "Planned analysis", text: "Code observations by task stage and need. Compare recurring patterns across sessions, retain exceptions, and connect each proposed change to the observations that support it." },
      { title: "Findings", text: "Findings are pending while the study is in progress." },
      { title: "Limitations", text: "A small qualitative study can identify friction and explain why it occurs. Estimating how frequently it occurs across the audience would require a different sampling approach." },
      { title: "Planned research communication", text: "Share a short readout with the task context, themes, anonymized examples, and candidate changes to test in a follow-up round." },
    ],
    links: [],
  },
];
