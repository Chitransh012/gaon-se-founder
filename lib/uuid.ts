const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ids come from the address bar or the browser, so check them before asking the database. */
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
