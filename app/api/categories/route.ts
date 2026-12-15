import { NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Category from "@/models/Category";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find()
      .select("id name description color -_id")
      .sort({ id: 1 })
      .lean()
      .exec();

    return NextResponse.json(
      {
        success: true,
        categories,
      },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "public, max-age=0, s-maxage=60, stale-while-revalidate=120",
        },
      },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to load categories.",
        categories: [],
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
