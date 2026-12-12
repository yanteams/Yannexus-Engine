import { expect, test } from "bun:test"
import { directoryHeader } from "../src/location"

test("reads the directory header, falling back to the legacy name the OpenCode SDK sends", () => {
  expect(directoryHeader({ "x-yannexus-directory": "/a" })).toBe("/a")
  expect(directoryHeader({ "x-opencode-directory": "/b" })).toBe("/b")
  expect(directoryHeader({ "x-yannexus-directory": "/a", "x-opencode-directory": "/b" })).toBe("/a")
  expect(directoryHeader({})).toBeUndefined()
})
