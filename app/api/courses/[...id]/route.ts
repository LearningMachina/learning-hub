import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"
import { courses, courseChunks } from "@/lib/db/schema"
import { eq, asc } from "drizzle-orm"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string[] }> },
) {
  const { id: segments } = await params
  const courseId = segments.join("/")

  try {
    const db = getDb()
    const [course] = await db
      .select({
        id: courses.id,
        title: courses.title,
        stage: courses.stage,
        language: courses.language,
        slug: courses.slug,
        content: courses.content,
        sortOrder: courses.sortOrder,
      })
      .from(courses)
      .where(eq(courses.id, courseId))
      .limit(1)

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 })
    }

    // Get section names from chunks
    const chunks = await db
      .select({ section: courseChunks.section })
      .from(courseChunks)
      .where(eq(courseChunks.courseId, courseId))
      .orderBy(asc(courseChunks.id))

    const sections = chunks.map((c) => c.section)

    return NextResponse.json({ ...course, sections })
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch course", details: (err as Error).message },
      { status: 500 },
    )
  }
}
