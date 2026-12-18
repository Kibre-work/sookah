"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/shared/lib/db";
import { isLocale } from "@/shared/i18n/config";
import { hashPassword, verifyPassword } from "./password";
import { createSession, destroySession } from "./session";

function pickLang(value) {
  return isLocale(value) ? value : "en";
}

// ---------- sign up ----------

const signUpSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(100),
});

export async function signUp(previousState, formData) {
  const lang = pickLang(formData.get("lang"));

  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return { error: "errorInvalid" };

  const { name, email, password } = parsed.data;

  let user;
  try {
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) return { error: "errorExists" };

    user = await db.user.create({
      data: {
        name,
        email,
        passwordHash: await hashPassword(password),
        role: "CUSTOMER", // always a customer; never taken from the form
      },
    });
  } catch (e) {
    if (e?.code === "P2002") return { error: "errorExists" };
    console.error("signUp failed", e);
    return { error: "errorGeneric" };
  }

  await createSession(user);
  redirect(`/${lang}`);
}

// ---------- log in ----------

const logInSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(100),
});

// A fake hash, so a wrong email takes as long as a wrong password.
// Otherwise the response time would reveal which emails have accounts.
let dummyHash;
function getDummyHash() {
  dummyHash ??= hashPassword("not-a-real-password");
  return dummyHash;
}

export async function logIn(previousState, formData) {
  const lang = pickLang(formData.get("lang"));

  const parsed = logInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return { error: "errorLogin" };

  const { email, password } = parsed.data;

  let user;
  try {
    user = await db.user.findUnique({ where: { email } });

    const ok = user
      ? await verifyPassword(password, user.passwordHash)
      : (await verifyPassword(password, await getDummyHash()), false);

    // same message for a wrong email and a wrong password
    if (!ok) return { error: "errorLogin" };
  } catch (e) {
    console.error("logIn failed", e);
    return { error: "errorGeneric" };
  }

  await createSession(user);

  // CHANGED: admins go straight to the dashboard, customers to the home page.
  if (user.role === "ADMIN") redirect("/admin");
  redirect(`/${lang}`);
}

// ---------- log out ----------

export async function logOut(formData) {
  const lang = pickLang(formData.get("lang"));
  await destroySession();
  redirect(`/${lang}`);
}