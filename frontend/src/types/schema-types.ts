// Every TypeScript type inferred from a Zod schema lives here, so the one
// `no-typeof-type` exception covers this file alone. The schemas themselves
// sit in `schemas.ts`.

import type { z as zod } from "zod/mini";

import type {
  API_TYPE_SCHEMA,
  APP_SETTINGS_SCHEMA,
  DEBATE_STATE_SCHEMA,
  ERROR_BODY_SCHEMA,
  PROVIDER_CONFIG_SCHEMA,
  PROVIDER_MODEL_OPTION_SCHEMA,
  PROVIDER_MODELS_RESPONSE_SCHEMA,
  ROOM_ENVELOPE_SCHEMA,
  ROOM_EVENT_ENVELOPE_SCHEMA,
  ROOM_EVENT_KIND_SCHEMA,
  ROOM_EVENT_SCHEMA,
  ROOM_REPORT_SCHEMA,
  ROOM_SCHEMA,
  ROOM_STATE_RESPONSE_SCHEMA,
  ROOM_STATE_SCHEMA,
  ROOMS_LIST_RESPONSE_SCHEMA,
  SETTINGS_ENVELOPE_SCHEMA,
  WORKSPACE_FILE_SCHEMA,
  WORKSPACE_FILES_RESPONSE_SCHEMA,
  WS_DEBATE_STATE_SCHEMA,
  WS_EVENT_SCHEMA,
  WS_REPORT_COMPLETED_SCHEMA,
  WS_REPORT_STARTED_SCHEMA,
  WS_REPORT_TOKEN_SCHEMA,
  WS_ROOM_STATE_SCHEMA,
  WS_ROW_ADDED_SCHEMA,
  WS_ROW_DELTA_SCHEMA,
  WS_ROW_FINISHED_SCHEMA,
  WS_SNAPSHOT_SCHEMA,
} from "./schemas.ts";

export type RoomState = zod.infer<typeof ROOM_STATE_SCHEMA>;
export type DebateState = zod.infer<typeof DEBATE_STATE_SCHEMA>;
export type ApiType = zod.infer<typeof API_TYPE_SCHEMA>;
export type ProviderConfig = zod.infer<typeof PROVIDER_CONFIG_SCHEMA>;
export type AppSettings = zod.infer<typeof APP_SETTINGS_SCHEMA>;
export type ProviderModelOption = zod.infer<
  typeof PROVIDER_MODEL_OPTION_SCHEMA
>;
export type ProviderModelsResponse = zod.infer<
  typeof PROVIDER_MODELS_RESPONSE_SCHEMA
>;
export type Room = zod.infer<typeof ROOM_SCHEMA>;
export type RoomEventKind = zod.infer<typeof ROOM_EVENT_KIND_SCHEMA>;
export type RoomEvent = zod.infer<typeof ROOM_EVENT_SCHEMA>;
export type RoomReport = zod.infer<typeof ROOM_REPORT_SCHEMA>;
export type WsSnapshot = zod.infer<typeof WS_SNAPSHOT_SCHEMA>;
export type WsRoomState = zod.infer<typeof WS_ROOM_STATE_SCHEMA>;
export type WsDebateState = zod.infer<typeof WS_DEBATE_STATE_SCHEMA>;
export type WsRowAdded = zod.infer<typeof WS_ROW_ADDED_SCHEMA>;
export type WsRowDelta = zod.infer<typeof WS_ROW_DELTA_SCHEMA>;
export type WsRowFinished = zod.infer<typeof WS_ROW_FINISHED_SCHEMA>;
export type WsReportStarted = zod.infer<typeof WS_REPORT_STARTED_SCHEMA>;
export type WsReportToken = zod.infer<typeof WS_REPORT_TOKEN_SCHEMA>;
export type WsReportCompleted = zod.infer<typeof WS_REPORT_COMPLETED_SCHEMA>;
export type WsEvent = zod.infer<typeof WS_EVENT_SCHEMA>;
export type RoomsListResponse = zod.infer<typeof ROOMS_LIST_RESPONSE_SCHEMA>;
export type RoomEnvelope = zod.infer<typeof ROOM_ENVELOPE_SCHEMA>;
export type SettingsEnvelope = zod.infer<typeof SETTINGS_ENVELOPE_SCHEMA>;
export type WorkspaceFile = zod.infer<typeof WORKSPACE_FILE_SCHEMA>;
export type WorkspaceFilesResponse = zod.infer<
  typeof WORKSPACE_FILES_RESPONSE_SCHEMA
>;
export type RoomStateResponse = zod.infer<typeof ROOM_STATE_RESPONSE_SCHEMA>;
export type RoomEventEnvelope = zod.infer<typeof ROOM_EVENT_ENVELOPE_SCHEMA>;
export type ErrorBody = zod.infer<typeof ERROR_BODY_SCHEMA>;
