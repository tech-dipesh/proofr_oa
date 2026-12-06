export const tags = ["backend", "frontend", "ai", "fintech", "devtools", "data", "infra", "mobile", "saas", "consumer"] as const
export const vocab: Record<string, string | undefined> = {
  python: "backend", fastapi: "backend", django: "backend", flask: "backend", node: "backend", "express.js": "backend", expressjs: "backend",
  golang: "backend", java: "backend", spring: "backend", postgres: "backend", postgresql: "backend", mysql: "backend", mongodb: "backend", redis: "backend",
  sql: "backend", prisma: "backend", graphql: "backend",
  react: "frontend", "next.js": "frontend", nextjs: "frontend", vue: "frontend", angular: "frontend", tailwind: "frontend", redux: "frontend",
  pytorch: "ai", tensorflow: "ai", "machine learning": "ai", llm: "ai", langchain: "ai", nlp: "ai", "deep learning": "ai", "scikit-learn": "ai", "computer vision": "ai",
  docker: "infra", kubernetes: "infra", aws: "infra", gcp: "infra", azure: "infra", terraform: "infra", "ci/cd": "infra", linux: "infra",
  pandas: "data", spark: "data", airflow: "data", kafka: "data", "data engineering": "data",
  android: "mobile", flutter: "mobile", "react native": "mobile", kotlin: "mobile", swift: "mobile", ios: "mobile",
  stripe: "fintech", upi: "fintech", payments: "fintech", fintech: "fintech",
  sdk: "devtools", cli: "devtools", devtools: "devtools", saas: "saas",
}
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")
const patterns = Object.keys(vocab).map((k) => ({ k, re: new RegExp(`(?<![a-z0-9])${esc(k)}(?![a-z0-9])`) }))
export function skillsIn(text: string) {
  const low = text.toLowerCase()
  const hits = patterns.filter(({ re }) => re.test(low))
  return hits.map(({ k }) => k)
}
export function tagsOf(words: string[]) {
  const low = words.map((w) => w.toLowerCase())
  const found = low.map((w) => vocab[w] ?? (tags.some((t) => t === w) ? w : ""))
  return [...new Set(found)].filter(Boolean)
}
const names: Record<string, string | undefined> = {
  fastapi: "FastAPI", postgres: "Postgres", postgresql: "PostgreSQL", mongodb: "MongoDB", mysql: "MySQL", sql: "SQL", aws: "AWS", gcp: "GCP", nlp: "NLP", llm: "LLM", graphql: "GraphQL",
  "ci/cd": "CI/CD", "next.js": "Next.js", nextjs: "Next.js", node: "Node.js", "express.js": "Express", expressjs: "Express", "react native": "React Native", pytorch: "PyTorch",
  tensorflow: "TensorFlow", langchain: "LangChain", ios: "iOS", upi: "UPI", golang: "Go", "scikit-learn": "scikit-learn", cli: "CLI", sdk: "SDK",
}
export function nice(skill: string) {
  const low = skill.toLowerCase()
  return names[low] ?? (skill === low ? low.charAt(0).toUpperCase() + low.slice(1) : skill)
}
