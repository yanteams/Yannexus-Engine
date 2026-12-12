import type { YanNexusEvent } from "@yannexus/client"
import { useClient } from "./client"

type EventMetadata = {
  directory: string | undefined
}
type YanNexusEventMap = { [Type in YanNexusEvent["type"]]: Extract<YanNexusEvent, { type: Type }> }

export function useEvent() {
  const client = useClient()

  function subscribe(handler: (event: YanNexusEvent, metadata: EventMetadata) => void) {
    return client.event.listen(({ details }) => {
      if (details.type === "server.connected") return
      handler(details, { directory: details.location?.directory })
    })
  }

  function on<T extends YanNexusEvent["type"]>(
    type: T,
    handler: (event: YanNexusEventMap[T], metadata: EventMetadata) => void,
  ) {
    return client.event.on(type, (event) => {
      handler(event, { directory: event.location?.directory })
    })
  }

  return {
    subscribe,
    on,
  }
}
