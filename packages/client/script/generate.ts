import { NodeFileSystem } from "@effect/platform-node"
import { compile, emitEffectImported, emitEffectShape, emitPromise, write } from "@yannexus/httpapi-codegen"
import {
  ClientApi,
  clientNamespace,
  effectOmitEndpoints,
  groupNames,
  promiseOmitEndpoints,
} from "@yannexus/protocol/client"
import { Agent } from "@yannexus/schema/agent"
import { Artifact } from "@yannexus/schema/artifact"
import { Command } from "@yannexus/schema/command"
import { Config } from "@yannexus/schema/config"
import { Credential } from "@yannexus/schema/credential"
import { Event } from "@yannexus/schema/event"
import { EventLog } from "@yannexus/schema/event-log"
import { FileDiff } from "@yannexus/schema/file-diff"
import { FileSystem } from "@yannexus/schema/filesystem"
import { Form } from "@yannexus/schema/form"
import { Generate } from "@yannexus/schema/generate"
import { Instruction } from "@yannexus/schema/instruction"
import { InstructionEntry } from "@yannexus/schema/instruction-entry"
import { Integration } from "@yannexus/schema/integration"
import { Job } from "@yannexus/schema/job"
import { Location } from "@yannexus/schema/location"
import { Mcp } from "@yannexus/schema/mcp"
import { Model } from "@yannexus/schema/model"
import { Money } from "@yannexus/schema/money"
import { Permission } from "@yannexus/schema/permission"
import { PermissionSaved } from "@yannexus/schema/permission-saved"
import { Plugin } from "@yannexus/schema/plugin"
import { Project } from "@yannexus/schema/project"
import { Worktree } from "@yannexus/schema/worktree"
import { AgentAttachment, FileAttachment, Prompt, PromptMention } from "@yannexus/schema/prompt"
import { PromptInput } from "@yannexus/schema/prompt-input"
import { Provider } from "@yannexus/schema/provider"
import { Pty } from "@yannexus/schema/pty"
import { PtyTicket } from "@yannexus/schema/pty-ticket"
import { Question } from "@yannexus/schema/question"
import { Reference } from "@yannexus/schema/reference"
import { AbsolutePath, RelativePath } from "@yannexus/schema/schema"
import { Schedule } from "@yannexus/schema/schedule"
import { Session } from "@yannexus/schema/session"
import { SessionMessage } from "@yannexus/schema/session-message"
import { SessionInbox } from "@yannexus/schema/session-inbox"
import { Shell } from "@yannexus/schema/shell"
import { Skill } from "@yannexus/schema/skill"
import { Snapshot } from "@yannexus/schema/snapshot"
import { UsageLimits } from "@yannexus/schema/usage-limits"
import { Vcs } from "@yannexus/schema/vcs"
import { WebSearch } from "@yannexus/schema/websearch"
import { Workspace } from "@yannexus/schema/workspace"
import { Effect, Schema } from "effect"
import { fileURLToPath } from "url"

const promiseContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: promiseOmitEndpoints,
  namespace: clientNamespace,
  aliases: true,
})
const effectContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: effectOmitEndpoints,
  namespace: clientNamespace,
  aliases: true,
})
const effectTypeReferences = [
  ...namespaceTypes("Agent", "@yannexus/schema/agent", Agent),
  ...namespaceTypes("Artifact", "@yannexus/schema/artifact", Artifact),
  ...namespaceTypes("Command", "@yannexus/schema/command", Command),
  ...namespaceTypes("Config", "@yannexus/schema/config", Config),
  ...namespaceTypes("Credential", "@yannexus/schema/credential", Credential),
  ...namespaceTypes("Event", "@yannexus/schema/event", Event),
  ...namespaceTypes("EventLog", "@yannexus/schema/event-log", EventLog),
  ...namespaceTypes("FileDiff", "@yannexus/schema/file-diff", FileDiff),
  ...namespaceTypes("FileSystem", "@yannexus/schema/filesystem", FileSystem),
  ...namespaceTypes("Form", "@yannexus/schema/form", Form),
  ...namespaceTypes("Generate", "@yannexus/schema/generate", Generate),
  ...namespaceTypes("Instruction", "@yannexus/schema/instruction", Instruction),
  ...namespaceTypes("InstructionEntry", "@yannexus/schema/instruction-entry", InstructionEntry),
  ...namespaceTypes("Integration", "@yannexus/schema/integration", Integration),
  ...namespaceTypes("Job", "@yannexus/schema/job", Job),
  typeReference("Location.PublicRef", "@yannexus/schema/location", Location.PublicRef),
  typeReference("Location.PublicInfo", "@yannexus/schema/location", Location.PublicInfo),
  ...namespaceTypes("Mcp", "@yannexus/schema/mcp", Mcp),
  ...namespaceTypes("Model", "@yannexus/schema/model", Model),
  ...namespaceTypes("Money", "@yannexus/schema/money", Money),
  ...namespaceTypes("Permission", "@yannexus/schema/permission", Permission),
  ...namespaceTypes("PermissionSaved", "@yannexus/schema/permission-saved", PermissionSaved),
  ...namespaceTypes("Plugin", "@yannexus/schema/plugin", Plugin),
  ...namespaceTypes("Project", "@yannexus/schema/project", Project),
  ...namespaceTypes("Worktree", "@yannexus/schema/worktree", Worktree),
  ...namespaceTypes("PromptInput", "@yannexus/schema/prompt-input", PromptInput),
  ...namespaceTypes("Provider", "@yannexus/schema/provider", Provider),
  ...namespaceTypes("Pty", "@yannexus/schema/pty", Pty),
  ...namespaceTypes("PtyTicket", "@yannexus/schema/pty-ticket", PtyTicket),
  ...namespaceTypes("Question", "@yannexus/schema/question", Question),
  ...namespaceTypes("Reference", "@yannexus/schema/reference", Reference),
  ...namespaceTypes("Schedule", "@yannexus/schema/schedule", Schedule),
  ...namespaceTypes("Session", "@yannexus/schema/session", Session),
  ...namespaceTypes("SessionMessage", "@yannexus/schema/session-message", SessionMessage),
  ...namespaceTypes("SessionInbox", "@yannexus/schema/session-inbox", SessionInbox),
  ...namespaceTypes("Shell", "@yannexus/schema/shell", Shell),
  ...namespaceTypes("Skill", "@yannexus/schema/skill", Skill),
  ...namespaceTypes("Snapshot", "@yannexus/schema/snapshot", Snapshot),
  ...namespaceTypes("UsageLimits", "@yannexus/schema/usage-limits", UsageLimits),
  ...namespaceTypes("Vcs", "@yannexus/schema/vcs", Vcs),
  ...namespaceTypes("WebSearch", "@yannexus/schema/websearch", WebSearch),
  ...namespaceTypes("Workspace", "@yannexus/schema/workspace", Workspace),
  typeReference("Prompt", "@yannexus/schema/prompt", Prompt),
  typeReference("PromptMention", "@yannexus/schema/prompt", PromptMention),
  typeReference("FileAttachment", "@yannexus/schema/prompt", FileAttachment),
  typeReference("AgentAttachment", "@yannexus/schema/prompt", AgentAttachment),
  typeReference("AbsolutePath", "@yannexus/schema/schema", AbsolutePath),
  typeReference("RelativePath", "@yannexus/schema/schema", RelativePath),
]

await Effect.runPromise(
  Effect.all(
    [
      write(
        emitPromise(promiseContract, {
          mutableOutputs: true,
        }),
        fileURLToPath(new URL("../src/promise/generated", import.meta.url)),
      ),
      write(
        emitEffectImported(effectContract, {
          module: "../../contract",
          api: "ClientApi",
          shapeModule: "../api/api.js",
        }),
        fileURLToPath(new URL("../src/effect/generated", import.meta.url)),
      ),
      write(
        emitEffectShape(effectContract, {
          typeReferences: effectTypeReferences,
          outputTypes: {
            "event.subscribe": {
              name: "OpenCodeEvent",
              import: 'import type { OpenCodeEvent } from "@yannexus/protocol/groups/event"',
            },
          },
        }),
        fileURLToPath(new URL("../src/effect/api", import.meta.url)),
      ),
    ],
    { concurrency: 3, discard: true },
  ).pipe(Effect.provide(NodeFileSystem.layer)),
)

function namespaceTypes(namespace: string, module: string, values: object) {
  return Object.entries(values).flatMap(([name, schema]) =>
    Schema.isSchema(schema) ? [typeReference(`${namespace}.${name}`, module, schema)] : [],
  )
}

function typeReference(name: string, module: string, schema: Schema.Top) {
  return {
    schema,
    name,
    import: `import type { ${name.split(".")[0]} } from ${JSON.stringify(module)}`,
  }
}
