// Everything you'd want to edit lives in this file.

export const person = {
  first: 'Vedika',
  last: 'Agrawal',
  email: 'vedikaagrawal28012005@gmail.com',
  linkedin: 'https://www.linkedin.com/in/vedika-agrawal-28v2005',
  github: 'https://github.com/VedikaAgrawal28',
  resume: '', // put a PDF in /public and write '/resume.pdf' here to show the button
  intro: 'I turn messy data into answers you can trust.',
  status:
    'Statistics and Data Science student at the University of Arizona, minoring in Astronomy. Former software development intern at IndiaMART. Open to full-time AI and software roles from May 2027.',
}

export type Chapter = {
  id: string
  title: string
  kind: string
  lead: string
  points: string[]
  tools: string
  note?: string // small grey line at the end
  link?: string // repo or write-up URL
}

// The first entry is shown under Experience, the rest under Projects.
export const chapters: Chapter[] = [
  {
    id: 'indiamart',
    title: 'Software Development Intern, IndiaMART',
    kind: 'Summer 2026',
    lead: 'Built an LLM classifier that sorts multilingual customer calls into six classes, reducing the need for manual transcript review.',
    points: [
      'Built a step that transcribes call audio, mostly in Hindi, before classification',
      'Turned errors from 1,500+ audited transcripts into rules and few-shot examples', 
      'Cut cost and latency with cacheable prompts',
      'Built a compliance guardrail, React dashboard and FastAPI backend',
    ],
    tools: 'Gemini API, Python, FastAPI, React, Salesforce',
  },
  {
    id: 'tesla',
    title: 'Tesla Market Share Analysis',
    kind: 'Bayesian changepoint analysis, team of three, fall 2026',
    lead: 'Found that Tesla’s share of Washington EV registrations most likely turned in 2021, with over 99% probability that the decline is real.',
    points: [
      'Estimated a decline of about 11% a year from about 300,000 registrations',
      'Wrote a Newton–Raphson estimator from scratch and checked it with 100,000 bootstrap runs',
      'Built and validated the changepoint model in Stan',
    ],
    tools: 'R, Stan, Python, Quarto',
    link: 'https://github.com/VedikaAgrawal28/DATA-375---Introduction-to-Statistical-Computing',
  },
  {
    id: 'air',
    title: 'Air Pollution and Temperature Model',
    kind: 'Regression analysis, team of three, fall 2026',
    lead: 'Showed that the link between colder air and fine-particle pollution is a winter effect.',
    points: [
      'Modeled 2,742 daily EPA readings from nine monitor sites',
      'Raised explained variation from 2% to 26% by adding season, site and their interactions',
      'Classified high-pollution days with a cross-validated AUC of 0.81',
    ],
    tools: 'Python, statsmodels, scikit-learn',
  },
  {
    id: 'students',
    title: 'At-Risk Student Predictor',
    kind: 'Predictive modeling, team of two, spring 2026',
    lead: 'Catches 96.88% of at-risk students, tuned to miss as few as possible.',
    points: [
      'Trained a random forest with 91.2% overall accuracy',
      'Compared four regression models on 6,600+ records; the best explained 73% of the variation in scores',
    ],
    tools: 'Python, scikit-learn, Pandas',
  },
  {
    id: 'exoplanets',
    title: 'NASA Exoplanet Analysis',
    kind: 'Statistical analysis, team of two, spring 2026',
    lead: 'Built an end-to-end analysis pipeline over 5,700+ NASA exoplanet records.',
    points: [
      'Fitted relationships with regression and maximum likelihood estimation',
      'Documented data quality problems and the biases in how planets get found',
    ],
    tools: 'R, tidyverse, Python',
    note: 'Drag the planet to see how its star dims.',
  },
  {
    id: 'mlb',
    title: 'MLB Payroll Analysis',
    kind: 'Data science project, spring 2025',
    lead: 'Examined how payroll and advanced performance metrics relate to team success in Major League Baseball.',
    points: [
      'Cleaned and validated real-world MLB data with Pandas and regex',
      'Applied k-means clustering, correlation and multivariable linear regression',
      'Presented conclusions about competitive balance with Plotly and Matplotlib charts',
    ],
    tools: 'Python, Pandas, Plotly, Matplotlib',
  },
  {
    id: 'markov',
    title: 'Markov Chain Text Generator',
    kind: 'Individual programming project, spring 2024',
    lead: 'Built a Python program that learns word patterns from a text and generates new, randomized text from them.',
    points: [
      'Wrote a custom hash table from scratch, using open addressing and linear probing',
      'Designed the Markov chain logic that maps each prefix to its possible next words',
      'Handled edge cases and validated user input',
    ],
    tools: 'Python',
  },
]

export type SkillGroup = 'Languages' | 'AI and machine learning' | 'Data and tools'
export const skills: Record<SkillGroup, string[]> = {
  Languages: ['Python', 'R', 'SQL', 'Java', 'JavaScript', 'MATLAB'],
  'AI and machine learning': ['Scikit-learn', 'RAG', 'NLP', 'Prompt engineering', 'Model evaluation', 'LangChain', 'LangGraph', 'Langfuse'],
  'Data and tools': ['Pandas', 'NumPy', 'SciPy', 'FastAPI', 'GCP', 'Docker', 'Git', 'Linux'],
}

export const background = [
  {
    when: 'May 2027',
    what: 'BS in Statistics and Data Science, minor in Astronomy',
    where: 'University of Arizona',
    note: 'Probability, regression, statistical computing, computational physics and observational astronomy.',
  },
  {
    when: 'Oct - Nov 2026',
    what: 'Semiconductor Advanced Packaging Fast Track',
    where: 'University of Arizona and Intel',
    note: 'Evaluated co-packaged optics manufacturing with a team, and wrote our manufacturing roadmap and process recommendations.',
  },
  {
    when: 'Hackathons',
    what: 'First Courageous Hack Award',
    where: 'TechTogether Chicago',
    note: 'Also took part in the NASA Space Apps Challenge and STEMist Hacks.',
  },
  {
    when: 'Training',
    what: 'Summer School in Statistics for Astronomers',
    where: 'Penn State',
    note: 'Also completed Measuring the Universe at Ashoka University.',
  },
  {
    when: 'Leadership',
    what: 'Co-founder and Vice-President, Sci-Tech Club',
    where: 'Mount Carmel School, Lucknow, 2021 to 2023',
    note: 'Led a team of 7 and coordinated activities for 500+ students.',
  },
]
