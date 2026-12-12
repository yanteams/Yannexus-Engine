import type { YanNexusEvent } from "@yannexus/client"
import type { SelectedEvent, SubscribeOptions } from "@yannexus/client/promise/api"

type EventType = Exclude<YanNexusEvent["type"], "server.connected">

export interface EventDomain {
  readonly subscribe: <Type extends EventType = EventType>(
    options?: SubscribeOptions<Type>,
  ) => AsyncIterable<SelectedEvent<YanNexusEvent, Type>>
}
