import "server-only";
import { notFound } from "next/navigation";
import { getCurrentUser } from "./session";

// Call this at the top of EVERY admin page and EVERY admin action.
// Anyone who is not an admin sees a normal "not found" page,
// so the admin area does not even reveal that it exists.
export async function requireAdmin() {
  const user = await getCurrentUser();
  console.log("requireAdmin sees:", user?.email, user?.role); // TEMPORARY
  if (!user || user.role !== "ADMIN") notFound();
  return user;
}