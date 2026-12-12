import { expect, test } from "bun:test"
import { selectTheme, selectThemeMode, supportsThemeMode, themeModes } from "@yannexus/theme/tui"
import { getYannexusTheme } from "../../../src/theme"

test("selects complete light and dark themes independently", () => {
  const light = selectTheme(getYannexusTheme(), "light")
  const dark = selectTheme(getYannexusTheme(), "dark")
  expect(selectTheme(getYannexusTheme())).toEqual(light)
  expect(light.hue).toEqual(getYannexusTheme().light.hue)
  expect(dark.text).toEqual(getYannexusTheme().base.text)
  expect(dark.hue).toEqual(getYannexusTheme().dark.hue)
  expect(selectThemeMode(getYannexusTheme(), "dark")).toEqual({ theme: dark, mode: "dark" })
})

test("selects the available mode when the requested mode is missing", () => {
  const lightOnly = { base: getYannexusTheme().base, light: getYannexusTheme().light } as const
  const darkOnly = { base: getYannexusTheme().base, dark: getYannexusTheme().dark } as const

  expect(themeModes(lightOnly)).toEqual(["light"])
  expect(themeModes(darkOnly)).toEqual(["dark"])
  expect(supportsThemeMode(lightOnly, "light")).toBeTrue()
  expect(supportsThemeMode(lightOnly, "dark")).toBeFalse()
  expect(selectThemeMode(lightOnly, "dark")).toEqual({ theme: selectTheme(getYannexusTheme(), "light"), mode: "light" })
  expect(selectThemeMode(darkOnly, "light")).toEqual({ theme: selectTheme(getYannexusTheme(), "dark"), mode: "dark" })
})
