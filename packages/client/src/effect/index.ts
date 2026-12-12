// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { OpenCode } from "./client.js"

export * from "./generated/index"
export { OpenCode } from "./client.js"
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
export { Agent } from "@yannexus/schema/agent"
export { Command } from "@yannexus/schema/command"
export { Config } from "@yannexus/schema/config"
export { Credential } from "@yannexus/schema/credential"
export { Event } from "@yannexus/schema/event"
export { EventLog } from "@yannexus/schema/event-log"
export { FileSystem } from "@yannexus/schema/filesystem"
export { Form } from "@yannexus/schema/form"
export { Integration } from "@yannexus/schema/integration"
export { Location } from "@yannexus/schema/location"
export { Model } from "@yannexus/schema/model"
export { Permission } from "@yannexus/schema/permission"
export { PermissionSaved } from "@yannexus/schema/permission-saved"
export { Project } from "@yannexus/schema/project"
export { Worktree } from "@yannexus/schema/worktree"
export { Vcs } from "@yannexus/schema/vcs"
export { Provider } from "@yannexus/schema/provider"
export { Pty } from "@yannexus/schema/pty"
export { Question } from "@yannexus/schema/question"
export { Reference } from "@yannexus/schema/reference"
export { WebSearch } from "@yannexus/schema/websearch"
export { AbsolutePath, RelativePath } from "@yannexus/schema/schema"
export { Session } from "@yannexus/schema/session"
export { SessionInbox } from "@yannexus/schema/session-inbox"
export { SessionMessage } from "@yannexus/schema/session-message"
export { Skill } from "@yannexus/schema/skill"
export { Prompt } from "@yannexus/schema/prompt"
export { PromptInput } from "@yannexus/schema/prompt-input"
export type { OpenCodeEvent } from "@yannexus/protocol/groups/event"
export type OpenCodeClient = Effect.Success<ReturnType<typeof OpenCode.make>>
