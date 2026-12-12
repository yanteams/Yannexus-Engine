import { ensurePluginRuntime, provides } from "@yannexus/plugin/runtime"
import { Plugin, PluginContextProvider, usePlugin } from "@yannexus/plugin/tui"
import { ensureRuntimePluginSupport } from "@opentui/solid/runtime-plugin-support/configure"

ensurePluginRuntime()
ensureRuntimePluginSupport({
  additional: {
    "@yannexus/plugin/tui": { Plugin, PluginContextProvider, usePlugin },
  },
  preserve: provides,
})
