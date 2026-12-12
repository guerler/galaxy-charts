import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "vitest";

test("the build loads in plain Node", () => {
    const outDir = mkdtempSync(join(tmpdir(), "xml-parser-"));
    try {
        execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "--outDir", outDir], {
            cwd: join(__dirname, ".."),
        });
        const entry = pathToFileURL(join(outDir, "index.js")).href;
        const script = `globalThis.DOMParser = class {}; const m = await import(${JSON.stringify(entry)}); console.log(typeof m.parseXML);`;
        const output = execFileSync(process.execPath, ["--input-type=module", "-e", script], { encoding: "utf8" });
        expect(output.trim()).toBe("function");
    } finally {
        rmSync(outDir, { recursive: true, force: true });
    }
}, 60000);
