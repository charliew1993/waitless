import { NextResponse } from "next/server";

// Force dynamic rendering
export const dynamic = "force-dynamic";
import prisma from "@/lib/db";

export async function GET() {
  try {
    const specialties = await prisma.specialty.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        tfcCode: true,
        name: true,
      },
    });

    return NextResponse.json({ specialties });
  } catch (error) {
    console.error("Error fetching specialties:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
