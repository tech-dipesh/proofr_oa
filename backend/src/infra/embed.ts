import { pipeline } from "@huggingface/transformers"
const load = () => pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2")
let loader: ReturnType<typeof load> | undefined
export async function embed(text: string) {
  loader ??= load()
  const extract = await loader
  const out = await extract(text, { pooling: "mean", normalize: true })
  return Array.from(out.data, Number)
}
