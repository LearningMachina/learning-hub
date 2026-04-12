import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"
import { courses } from "@/lib/db/schema"
import { eq, asc } from "drizzle-orm"

export async function GET(request: NextRequest) {
  const language = request.nextUrl.searchParams.get("language") ?? "en"

  try {
    const db = getDb()
    const rows = await db
      .select({
        id: courses.id,
        title: courses.title,
        slug: courses.slug,
        stage: courses.stage,
        sortOrder: courses.sortOrder,
      })
      .from(courses)
      .where(eq(courses.language, language))
      .orderBy(asc(courses.stage), asc(courses.sortOrder))

    // Group by stage
    const stageMap = new Map<string, { id: string; title: string; slug: string }[]>()
    for (const row of rows) {
      const list = stageMap.get(row.stage) ?? []
      list.push({ id: row.id, title: row.title, slug: row.slug })
      stageMap.set(row.stage, list)
    }

    const stages = Array.from(stageMap.entries()).map(([id, courseList]) => ({
      id,
      title: formatStageTitle(id),
      courses: courseList,
    }))

    return NextResponse.json({ stages })
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch courses", details: (err as Error).message },
      { status: 500 },
    )
  }
}

function formatStageTitle(stageId: string): string {
  return stageId
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}
