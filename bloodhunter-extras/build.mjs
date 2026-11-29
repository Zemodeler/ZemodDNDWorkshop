import { compilePack } from "@foundryvtt/foundryvtt-cli";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { rmSync, existsSync } from "fs";
const here = dirname(fileURLToPath(import.meta.url));
const dest = resolve(here, "packs", "extras");
if (existsSync(dest)) rmSync(dest, { recursive: true });
await compilePack(resolve(here, "src"), dest, { log: true });
