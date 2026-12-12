interface ImportMetaEnv {
  readonly YANNEXUS_ENGINE_CHANNEL: string
  readonly YANNEXUS_ENGINE_VERSION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
