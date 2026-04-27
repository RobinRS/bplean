import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { eq, asc } from "drizzle-orm";
import { db } from "#/server/db";
import { users } from "#/server/db/schema";
import { auth } from "#/server/auth";

export const getAllUsers = createServerFn({ method: "GET" }).handler(
  async () => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "admin") throw new Error("Forbidden");

    return db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(asc(users.createdAt));
  }
);

export const updateUserRole = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { userId: string; role: "user" | "author" | "admin" }) => data
  )
  .handler(async ({ data }) => {
    const request = getRequest();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) throw new Error("Unauthorized");
    if (session.user.role !== "admin") throw new Error("Forbidden");
    if (data.userId === session.user.id)
      throw new Error("Cannot change your own role");

    await db
      .update(users)
      .set({ role: data.role })
      .where(eq(users.id, data.userId));
  });
