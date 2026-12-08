"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { loginSchema, registerSchema } from "@/lib/validations/auth.schema";
import type { ActionResult } from "@/types/products";

export async function registerUserAction(
  _prevState: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: { email: ["Email is already registered"] },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
    await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "USER",
    });
  } catch {
    return {
      success: false,
      message: "Could not create account. Please try again.",
    };
  }

  const callbackUrl = String(formData.get("callbackUrl") || "/");
  redirect(`/login?registered=1&callbackUrl=${encodeURIComponent(callbackUrl)}`);
}

export async function loginAction(
  _prevState: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter a valid email and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const callbackUrl = String(formData.get("callbackUrl") || "/");

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }
    return {
      success: false,
      message: "Sign in failed. Please try again.",
    };
  }

  redirect(callbackUrl.startsWith("/") ? callbackUrl : "/");
}

export async function googleSignInAction(callbackUrl = "/") {
  await signIn("google", { redirectTo: callbackUrl.startsWith("/") ? callbackUrl : "/" });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
