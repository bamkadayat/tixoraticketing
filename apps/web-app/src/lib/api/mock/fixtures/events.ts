import type { Event } from "@tixora/shared";
import { event } from "./build.ts";
import { fjordEvents } from "./fjord.ts";
import { nordlysEvents } from "./nordlys.ts";

/* 12 events across the five cities: one 3-day festival, one sold out, one ended, one scheduled, one draft. */
export const events: Event[] = [...nordlysEvents, ...fjordEvents].map(event);
