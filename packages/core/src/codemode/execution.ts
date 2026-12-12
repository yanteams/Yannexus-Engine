export * as CodeModeExecution from "./execution.js"

import type { Context as ToolContext } from "@yannexus/schema/tool"
import { Context } from "effect"

/** The `execute` call a Code Mode program runs under, so extensions can act for its session like a tool does. */
export class Service extends Context.Service<Service, ToolContext>()("@yannexus/CodeModeExecution") {}
