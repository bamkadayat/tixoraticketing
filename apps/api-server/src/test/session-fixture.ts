import { randomUUID } from "node:crypto";
import type { Db } from "@tixora/db";
import express from "express";
import request from "supertest";
import type { AuthSettings } from "../app.ts";
import { startSession } from "../modules/auth/session.ts";
import { testAuth } from "./auth-settings.ts";

/* Users for auth tests, all with one ID prefix so `removeUsers` deletes them (and their sessions) at the end. */
export function sessionFixture(db: Db) {
  const run = `t-${randomUUID().slice(0, 8)}`;

  async function newUser() {
    const id = `${run}-${randomUUID().slice(0, 8)}`;
    await db.user.create({ data: { id, email: `${id}@example.no` } });
    return id;
  }

  /* Sign-in endpoints arrive in later slices; this starts a session the way they will, with startSession. */
  async function signIn(userId: string, auth: AuthSettings = testAuth()) {
    const signer = express().post("/", async (_req, res) => {
      await startSession(db, auth.cookie, res, userId);
      res.status(204).end();
    });
    const res = await request(signer).post("/");
    const setCookie = res.headers["set-cookie"]?.[0] ?? "";
    const token = /^tixora_session=([^;]*)/.exec(setCookie)?.[1] ?? "";
    return { setCookie, token, cookie: `tixora_session=${token}` };
  }

  const removeUsers = () => db.user.deleteMany({ where: { id: { startsWith: run } } });

  return { newUser, signIn, removeUsers };
}
