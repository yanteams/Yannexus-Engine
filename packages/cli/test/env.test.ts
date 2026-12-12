import { expect, test } from "bun:test"
import { Env } from "../src/env"

test("session environment omits server credentials", () => {
  const previousPassword = process.env.YANNEXUS_ENGINE_PASSWORD
  const previousLegacyPassword = process.env.YANNEXUS_ENGINE_SERVER_PASSWORD
  const previousValue = process.env.YANNEXUS_ENGINE_SESSION_ENV_TEST
  process.env.YANNEXUS_ENGINE_PASSWORD = "password"
  process.env.YANNEXUS_ENGINE_SERVER_PASSWORD = "legacy"
  process.env.YANNEXUS_ENGINE_SESSION_ENV_TEST = "included"

  const environment = Env.session()

  if (previousPassword === undefined) delete process.env.YANNEXUS_ENGINE_PASSWORD
  else process.env.YANNEXUS_ENGINE_PASSWORD = previousPassword
  if (previousLegacyPassword === undefined) delete process.env.YANNEXUS_ENGINE_SERVER_PASSWORD
  else process.env.YANNEXUS_ENGINE_SERVER_PASSWORD = previousLegacyPassword
  if (previousValue === undefined) delete process.env.YANNEXUS_ENGINE_SESSION_ENV_TEST
  else process.env.YANNEXUS_ENGINE_SESSION_ENV_TEST = previousValue

  expect(environment.YANNEXUS_ENGINE_PASSWORD).toBeUndefined()
  expect(environment.YANNEXUS_ENGINE_SERVER_PASSWORD).toBeUndefined()
  expect(environment.YANNEXUS_ENGINE_SESSION_ENV_TEST).toBe("included")
})
