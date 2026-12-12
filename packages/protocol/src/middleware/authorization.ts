import { HttpApiMiddleware } from "effect/http-api"
import { UnauthorizedError } from "../errors.js"

export class Authorization extends HttpApiMiddleware.Service<Authorization>()("@yannexus/HttpApiAuthorization", {
  error: UnauthorizedError,
}) {}
