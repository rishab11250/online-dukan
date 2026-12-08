import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ServiceError } from "@/lib/services/errors";

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ServiceError("Malformed JSON request body.", 400);
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof ServiceError) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status }
    );
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed.",
        fieldErrors: error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }
  console.error("API error:", error);
  return NextResponse.json(
    { success: false, message: "Internal server error." },
    { status: 500 }
  );
}
