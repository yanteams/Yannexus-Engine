import { Agent } from "@yannexus/core/agent"
import { Artifact } from "@yannexus/core/artifact"
import { AISDK } from "@yannexus/core/aisdk"
import { Command } from "@yannexus/core/command"
import { Config } from "@yannexus/core/config"
import { Credential } from "@yannexus/core/credential"
import { Database } from "@yannexus/core/database/database"
import { Environment } from "@yannexus/core/environment/index"
import { FileAccess } from "@yannexus/core/file-access"
import { LayerNodePlatform } from "@yannexus/util/effect/app-node-platform"
import { AppProcess } from "@yannexus/util/process"
import { LayerNode } from "@yannexus/util/effect/layer-node"
import { Bus } from "@yannexus/core/bus"
import { FileSystem } from "@yannexus/core/filesystem"
import { FSUtil } from "@yannexus/util/fs-util"
import { Global } from "@yannexus/util/global"
import { Form } from "@yannexus/core/form"
import { Generate } from "@yannexus/core/generate"
import { InstructionDiscovery } from "@yannexus/core/instruction-discovery"
import { Integration } from "@yannexus/core/integration"
import { Job } from "@yannexus/core/job"
import { KV } from "@yannexus/core/kv"
import { Location } from "@yannexus/core/location"
import { Mcp } from "@yannexus/core/mcp/index"
import { Model } from "@yannexus/core/model"
import { Npm } from "@yannexus/util/npm"
import { Plugin } from "@yannexus/core/plugin"
import { PluginHooks } from "@yannexus/core/plugin/hooks"
import { Provider } from "@yannexus/core/provider"
import { Session } from "@yannexus/core/session"
import { SharedCache } from "@yannexus/core/shared-cache"
import { InstructionEntry } from "@yannexus/core/session/instruction-entry"
import { PersistentPty } from "@yannexus/core/persistent-pty"
import { LocationServiceMap } from "@yannexus/core/location-service-map"
import { AppNodeBuilder } from "@yannexus/core/effect/app-node-builder"
import { Permission } from "@yannexus/core/permission"
import { Reference } from "@yannexus/core/reference"
import { Rpc } from "@yannexus/core/rpc"
import { Skill } from "@yannexus/core/skill"
import { SkillDiscovery } from "@yannexus/core/skill/discovery"
import { Watcher } from "@yannexus/core/filesystem/watcher"
import { Tool } from "@yannexus/core/tool"
import { Vcs } from "@yannexus/core/vcs"
import { WebSearch } from "@yannexus/core/websearch"
import { Worktree } from "@yannexus/core/worktree"
import { WorktreeStrategies } from "@yannexus/core/worktree/strategies"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"
import { emptyMcpLayer } from "../fixture/mcp"
import { offlineModels } from "../fixture/models"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: (name) => Effect.succeed({ directory: "", name }),
    resolve: (name) => Effect.succeed({ directory: "", name }),
    check: () => Effect.succeed(false),
    update: (name) => Effect.succeed({ directory: "", name }),
    which: () => Effect.undefined,
  }),
)

const generateLayer = Layer.succeed(
  Generate.Service,
  Generate.Service.of({
    text: () => Effect.succeed(""),
    image: () => Effect.die("unused"),
    decisions: () => Effect.die("unused"),
  }),
)

const configLayer = Config.testLayer()

const permissionLayer = Layer.succeed(
  Permission.Service,
  Permission.Service.of({
    close: Effect.void,
    ask: (input) => Effect.succeed({ id: input.id ?? Permission.ID.create(), effect: "ask" }),
    assert: () => Effect.void,
    assertNotDenied: () => Effect.void,
    allows: () => Effect.succeed(false),
    reply: () => Effect.void,
    get: () => Effect.succeed(undefined),
    forSession: () => Effect.succeed([]),
    list: () => Effect.succeed([]),
  }),
)

export const makePluginTestLayer = (permission = permissionLayer, generate = generateLayer) =>
  AppNodeBuilder.build(
    LayerNode.group([
      AppProcess.node,
      FileSystem.node,
      FSUtil.node,
      Location.node,
      Npm.node,
      Credential.node,
      Config.node,
      Database.node,
      Environment.node,
      FileAccess.node,
      Global.node,
      Bus.node,
      Form.node,
      Generate.node,
      LayerNodePlatform.httpClient,
      Plugin.node,
      Agent.node,
      Artifact.node,
      AISDK.node,
      Provider.node,
      Model.node,
      Command.node,
      InstructionDiscovery.node,
      Integration.node,
      Job.node,
      KV.node,
      Mcp.node,
      Session.node,
      SharedCache.node,
      InstructionEntry.node,
      PersistentPty.node,
      LocationServiceMap.node,
      Permission.node,
      PluginHooks.node,
      Reference.node,
      Rpc.node,
      Skill.node,
      SkillDiscovery.node,
      Tool.node,
      Vcs.node,
      Watcher.node,
      WebSearch.node,
      Worktree.node,
      WorktreeStrategies.node,
    ]),
    [
      Location.node.replace(tempLocationLayer),
      Npm.node.replace(npmLayer),
      Config.node.replace(configLayer),
      Mcp.node.replace(emptyMcpLayer),
      Generate.node.replace(generate),
      Permission.node.replace(permission),
      offlineModels,
    ],
  ).pipe(Layer.provideMerge(configLayer))

export const PluginTestLayer = makePluginTestLayer()
