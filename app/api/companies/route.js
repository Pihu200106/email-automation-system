import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  console.log("API HIT");

  try {
    const body = await req.json();
    const { minSize, maxSize, limit } = body;

    const [rows] = await db.query(
      `
      SELECT company_name, industry, min_size, max_size
      FROM companies
      WHERE min_size <= ? AND max_size >= ?
      LIMIT ?
      `,
      [maxSize, minSize, limit]
    );

    return NextResponse.json({ companies: rows });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch companies" },
      { status: 500 }
    );
  }
}
