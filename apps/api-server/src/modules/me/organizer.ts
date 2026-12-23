import { Prisma, type Db } from "@tixora/db";
import type { Organizer } from "@tixora/shared";

const organizerSelect = { id: true, name: true, verified: true } as const;

/* Q-052, B6 item 7: the user's organizer profile, unverified until the owner reviews it. A user has at most
   one (organizers.user_id is unique), so a second call returns the first one unchanged. The role only goes up:
   an attendee becomes an organizer, an organizer or the owner keeps their role. */
function createOrFind(db: Db, userId: string, name: string): Promise<Organizer> {
  return db.$transaction(async (tx) => {
    const organizer = await tx.organizer.upsert({
      where: { userId },
      create: { userId, name },
      update: {},
      select: organizerSelect,
    });
    await tx.user.updateMany({ where: { id: userId, role: "attendee" }, data: { role: "organizer" } });
    return organizer;
  });
}

const isUniqueViolation = (err: unknown) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";

/* Two requests at once (a double click) both miss and both insert; the loser finds the winner's on retry. */
export async function becomeOrganizer(db: Db, userId: string, name: string): Promise<Organizer> {
  try {
    return await createOrFind(db, userId, name);
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    return createOrFind(db, userId, name);
  }
}
