import { Option, Schema } from "effect"

declare const YANNEXUS_ENGINE_VERSION: string
declare const YANNEXUS_ENGINE_CHANNEL: string
declare const YANNEXUS_ENGINE_ARTIFACT: string
declare const YANNEXUS_ENGINE_RELEASE_HIGHLIGHTS: string

const version = typeof YANNEXUS_ENGINE_VERSION === "string" ? YANNEXUS_ENGINE_VERSION : "local"
const channel = typeof YANNEXUS_ENGINE_CHANNEL === "string" ? YANNEXUS_ENGINE_CHANNEL : "local"
const artifact = typeof YANNEXUS_ENGINE_ARTIFACT === "string" ? YANNEXUS_ENGINE_ARTIFACT : "cli"
// Stable release builds embed the release notes' Highlights; every other build has none.
const highlights =
  typeof YANNEXUS_ENGINE_RELEASE_HIGHLIGHTS === "string"
    ? Option.getOrElse(
        Schema.decodeUnknownOption(
          Schema.fromJsonString(Schema.Array(Schema.Struct({ title: Schema.String, body: Schema.String }))),
        )(YANNEXUS_ENGINE_RELEASE_HIGHLIGHTS),
        () => [],
      )
    : []

export {
  version as YANNEXUS_ENGINE_VERSION,
  channel as YANNEXUS_ENGINE_CHANNEL,
  artifact as YANNEXUS_ENGINE_ARTIFACT,
  highlights as YANNEXUS_ENGINE_HIGHLIGHTS,
}
export const YANNEXUS_ENGINE_LOCAL = channel === "local"
