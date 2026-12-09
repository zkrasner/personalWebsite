import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FROZEN_COVER_IDS } from "../../../../infra/functions/shared/frozen-covers.js";

const dir = join(__dirname, "../../../../public/covers");
const files = readdirSync(dir).filter((f) => f.endsWith(".jpg"));

describe("frozen covers", () => {
  it("every id has a file and every file has an id", () => {
    const fileIds = files.map((f) => Number(f.replace(".jpg", "")));
    expect(fileIds.filter((id) => !FROZEN_COVER_IDS.has(id))).toEqual([]);
    expect([...FROZEN_COVER_IDS].filter((id) => !fileIds.includes(id))).toEqual(
      [],
    );
  });

  it("files are JPEG", () => {
    for (const f of files) {
      const head = readFileSync(join(dir, f)).subarray(0, 3);
      expect([...head], f).toEqual([0xff, 0xd8, 0xff]);
    }
  });
});
