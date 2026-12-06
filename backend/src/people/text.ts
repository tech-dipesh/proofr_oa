const aliases: Record<string, string | undefined> = {
  iitd: "iit delhi", iitb: "iit bombay", iitm: "iit madras", iitk: "iit kanpur", iitkgp: "iit kharagpur", "iit kgp": "iit kharagpur",
  nitt: "nit trichy", iiith: "iiit hyderabad", iiitd: "iiit delhi", "university of delhi": "delhi university", du: "delhi university",
  bangalore: "bengaluru", gurgaon: "gurugram", bombay: "mumbai", "new delhi": "delhi",
}
export const norm = (s: string) => s.toLowerCase().replace(/indian institute of technology/g, "iit").replace(/national institute of technology/g, "nit").replace(/birla institute of technology and science/g, "bits").replace(/indian institute of information technology/g, "iiit").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim()
const canon = (s: string) => aliases[norm(s)] ?? norm(s)
export function same(a: string, b: string) {
  const x = canon(a)
  const y = canon(b)
  return x === y || (Math.min(x.length, y.length) >= 5 && (x.includes(y) || y.includes(x)))
}
