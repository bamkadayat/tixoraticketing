import { isoDateTime, type EventFilters } from "@tixora/shared";
import { ApiError } from "../../middleware/errors.ts";

export type Sort = EventFilters["sort"];
/* The last row of a page: its sort value and ID (Q-004, R-DB-6). The sort travels with it, so a cursor can't
   be reused for another sort. */
export type Cursor = { s: Sort; v: string | number; id: string };

export const encodeCursor = (cursor: Cursor) => Buffer.from(JSON.stringify(cursor)).toString("base64url");

const invalid = () => new ApiError("VALIDATION_FAILED", "The cursor is not valid", { field: "cursor" });

function parseJson(text: string): unknown {
  try {
    return JSON.parse(Buffer.from(text, "base64url").toString("utf8"));
  } catch {
    throw invalid();
  }
}

/* A cursor is input like any other (R-DB-3): its value must have the sort's type. */
export function decodeCursor(text: string, sort: Sort): Cursor {
  const value = parseJson(text);
  if (typeof value !== "object" || value === null) throw invalid();
  const { s, v, id } = value as Record<string, unknown>;
  const validValue = sort === "date" ? isoDateTime.safeParse(v).success : Number.isSafeInteger(v);
  if (s !== sort || !validValue || typeof id !== "string" || id.length === 0 || id.length > 64) {
    throw invalid();
  }
  return { s: sort, v: v as string | number, id };
}
