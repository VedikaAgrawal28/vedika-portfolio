// Everything you'd want to edit lives in this file.

export const person = {
  first: 'Vedika',
  last: 'Agrawal',
  email: 'vedikaagrawal28012005@gmail.com',
  linkedin: 'https://www.linkedin.com/in/vedika-agrawal-28v2005',
  github: 'https://github.com/VedikaAgrawal28',
  resume: '', // put a PDF in /public and write '/resume.pdf' here to show the button
  intro:
    'I build AI classifiers and the software around them, then use statistics to check whether they can be trusted.',
  status:
    'Statistics and data science student at the University of Arizona, looking for full-time AI and software roles from May 2027.',
}

export type Chapter = {
  id: string
  title: string
  kind: string
  lead: string
  points: string[]
  tools: string
  stars: string // what the constellation represents
  link?: string // repo or write-up URL
}

export const chapters: Chapter[] = [
  {
    id: 'indiamart',
    title: 'Teaching a model to hear what callers mean',
    kind: 'Software development intern at IndiaMART, summer 2026',
    lead: 'I designed an LLM classifier that sorts multilingual customer calls into six classes, so quality audits no longer depend on someone reading every transcript.',
    points: [
      'Audited 1,500+ transcripts, then turned the mistakes into rules and few-shot examples.',
      'Split prompts into cacheable parts to cut cost and latency.',
      'Added a deterministic guardrail that overrides the model on compliance-critical decisions.',
      'Built and tested the React dashboard and FastAPI backend.',
    ],
    tools: 'Gemini, Python, FastAPI, React, Salesforce',
    stars: 'Six star clusters, one for each class.',
  },
  {
    id: 'tesla',
    title: 'Finding the year Tesla’s share turned',
    kind: 'Bayesian changepoint analysis, team of three, fall 2026',
    lead: 'About 300,000 Washington EV registrations point to 2021 as the most likely turning point, with over 99% probability that the decline is real.',
    points: [
      'Estimated a decline of about 11% a year.',
      'Wrote the Newton–Raphson estimator from scratch and checked it with 100,000 bootstrap runs.',
      'Built and validated the changepoint model in Stan.',
    ],
    tools: 'R, Stan, Python, Quarto',
    link: 'https://github.com/VedikaAgrawal28/DATA-375---Introduction-to-Statistical-Computing',
    stars: 'One bright star per year. The line changes color at the turning point.',
  },
  {
    id: 'air',
    title: 'When colder air means dirtier air',
    kind: 'Regression analysis, team of three, fall 2026',
    lead: 'Temperature alone explained 2% of the variation in fine-particle pollution. Adding season, site and their interactions raised that to 26%, and showed the temperature effect belongs to winter.',
    points: [
      'Modeled 2,742 daily EPA readings from nine monitors.',
      'Classified high-pollution days with a cross-validated AUC of 0.81.',
      'Checked the results with robust errors, mixed models and outlier refits.',
    ],
    tools: 'Python, statsmodels, scikit-learn',
    stars: 'Nine chains of stars, one per air monitor, rising in winter.',
  },
  {
    id: 'students',
    title: 'Spotting struggling students early',
    kind: 'Predictive modeling, team of two, spring 2026',
    lead: 'Missing a student who needs help costs more than checking on one who doesn’t, so I tuned for recall. The model catches 96.88% of at-risk students.',
    points: [
      'Trained a random forest with 91.2% overall accuracy.',
      'Compared four regression models on 6,600+ records to find what drives results.',
      'The best one explained 73% of the variation in scores.',
    ],
    tools: 'Python, scikit-learn, Pandas',
    stars: 'Every star is a student. The bright ones lifted out are flagged for help.',
  },
  {
    id: 'exoplanets',
    title: 'Measuring planets around other stars',
    kind: 'Statistical analysis, spring 2026',
    lead: 'I built an end-to-end pipeline over 5,700+ NASA exoplanet records, then wrote up what the data can and can’t tell us.',
    points: [
      'Fitted relationships with regression and maximum likelihood estimation.',
      'Documented data quality problems and the biases in how planets get found.',
    ],
    tools: 'Python, Pandas, NumPy, SciPy',
    stars: 'Many planets are found this way: a star dims slightly when something crosses it. Drag the planet to try it.',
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
    when: '2026',
    what: 'Semiconductor Advanced Packaging Fast Track',
    where: 'University of Arizona and Intel',
    note: 'Evaluated co-packaged optics manufacturing with a team, and wrote our manufacturing roadmap and process recommendations.',
  },
  {
    when: 'May 2027',
    what: 'BS in Statistics and Data Science, minor in Astronomy',
    where: 'University of Arizona',
    note: 'Probability, regression, statistical computing, computational physics and quantum physics.',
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
]
