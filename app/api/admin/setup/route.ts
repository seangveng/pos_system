import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function GET() {
  try {
    await connectDB();

    const ownerExists = await User.exists({ role: "OWNER" });

    return jsonResponse({
      success: true,
      setupRequired: !ownerExists,
    });
  } catch {
    return jsonResponse(
      {
        success: false,
        message: "Unable to check initial setup status.",
      },
      503,
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const configuredKey = process.env.OWNER_SETUP_KEY;

    if (!configuredKey || configuredKey.length < 32) {
      return jsonResponse(
        {
          success: false,
          message: "Initial owner setup is not configured.",
        },
        503,
      );
    }

    const suppliedKey = request.headers.get("x-owner-setup-key") || "";

    if (
      suppliedKey.length !== configuredKey.length ||
      !Buffer.from(suppliedKey).equals(Buffer.from(configuredKey))
    ) {
      return jsonResponse(
        {
          success: false,
          message: "Invalid setup authorization.",
        },
        403,
      );
    }

    await connectDB();

    // Only one initial OWNER may ever be registered through this endpoint.
    const ownerExists = await User.exists({ role: "OWNER" });

    if (ownerExists) {
      return jsonResponse(
        {
          success: false,
          code: "SETUP_ALREADY_COMPLETED",
          message: "An OWNER account already exists. Initial setup is disabled.",
        },
        409,
      );
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse(
        { success: false, message: "Invalid request body." },
        400,
      );
    }

    const input = body as Record<string, unknown>;

    const name = typeof input.name === "string" ? input.name.trim() : "";
    const email =
      typeof input.email === "string"
        ? input.email.trim().toLowerCase()
        : "";
    const password =
      typeof input.password === "string" ? input.password : "";

    if (!name || !email || !password) {
      return jsonResponse(
        {
          success: false,
          message: "Name, email and password are required.",
        },
        400,
      );
    }

    if (name.length > 100) {
      return jsonResponse(
        { success: false, message: "Name is too long." },
        400,
      );
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return jsonResponse(
        { success: false, message: "Please enter a valid email address." },
        400,
      );
    }

    if (password.length < 8 || password.length > 72) {
      return jsonResponse(
        {
          success: false,
          message: "Password must be between 8 and 72 characters.",
        },
        400,
      );
    }

    const existingUser = await User.findOne({ email }).select("_id");

    if (existingUser) {
      return jsonResponse(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        409,
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await User.create({
      name,
      email,
      passwordHash,
      role: "OWNER",
      status: "ACTIVE",
    });

    return jsonResponse(
      {
        success: true,
        message: "Initial OWNER account created successfully. You can now log in.",
        redirectTo: "/admin/login",
      },
      201,
    );
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return jsonResponse(
        {
          success: false,
          message: "This email is already registered.",
        },
        409,
      );
    }

    return jsonResponse(
      {
        success: false,
        message: "Unable to create the initial OWNER account.",
      },
      500,
    );
  }
}
