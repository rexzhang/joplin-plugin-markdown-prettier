import fs from "node:fs/promises";
import path from "node:path";
import { getProcessor, LangVariant } from "sh-syntax/browser";

const processor = getProcessor(async (imports) => {
  const wasm = await fs.readFile(path.join(__dirname, "sh-syntax.wasm"));
  return (await WebAssembly.instantiate(wasm, imports)).instance;
});

export { LangVariant, processor };
