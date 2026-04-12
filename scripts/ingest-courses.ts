import { readdirSync, statSync } from "fs"
import { join, resolve } from "path"
import { parseCourseFile } from "../lib/rag/parser"
import { embedBatch } from "../lib/rag/embeddings"
import { getDb } from "../lib/db"
import { courses, courseChunks } from "../lib/db/schema"
import { sql } from "drizzle-orm"

// Parse CLI flags
const args = process.argv.slice(2)
const flags = {
  language: getFlag(args, "--language"),
  stage: getFlag(args, "--stage"),
  dryRun: args.includes("--dry-run"),
}

function getFlag(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name)
  if (idx === -1 || idx + 1 >= args.length) return undefined
  return args[idx + 1]
}

function findMarkdownFiles(dir: string): string[] {
  const files: string[] = []
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      files.push(...findMarkdownFiles(fullPath))
    } else if (entry.endsWith(".md") && entry !== "README.md") {
      files.push(fullPath)
    }
  }
  return files.sort()
}

async function main() {
  const coursesPath = resolve(process.env.COURSES_PATH ?? "../courses")
  console.log(`📂 Courses path: ${coursesPath}`)
  console.log(`🔧 Flags: language=${flags.language ?? "all"}, stage=${flags.stage ?? "all"}, dry-run=${flags.dryRun}`)
  console.log()

  // Only ingest English courses (other languages not used for RAG)
  const langFilter = flags.language ?? "en"
  const langDirs = readdirSync(coursesPath).filter((d) => {
    const stat = statSync(join(coursesPath, d))
    if (!stat.isDirectory()) return false
    return d === langFilter
  })

  if (langDirs.length === 0) {
    console.error("❌ No language directories found")
    process.exit(1)
  }

  // Collect all course files
  const courseFiles: Array<{ filePath: string; language: string; stage: string }> = []

  for (const lang of langDirs) {
    const langPath = join(coursesPath, lang)
    const stageDirs = readdirSync(langPath).filter((d) => {
      const stat = statSync(join(langPath, d))
      if (!stat.isDirectory()) return false
      if (flags.stage && d !== flags.stage) return false
      return true
    })

    for (const stage of stageDirs) {
      const stagePath = join(langPath, stage)
      const mdFiles = findMarkdownFiles(stagePath)
      for (const f of mdFiles) {
        courseFiles.push({ filePath: f, language: lang, stage })
      }
    }
  }

  console.log(`📄 Found ${courseFiles.length} course files\n`)

  if (courseFiles.length === 0) {
    console.log("Nothing to ingest.")
    return
  }

  // Parse all files
  const parsed = courseFiles.map(({ filePath, language, stage }) =>
    parseCourseFile(filePath, language, stage),
  )

  if (flags.dryRun) {
    let totalChunks = 0
    for (const course of parsed) {
      console.log(`  ${course.id} — "${course.title}" (${course.sections.length} chunks)`)
      totalChunks += course.sections.length
    }
    console.log(`\n📊 Total: ${parsed.length} courses, ${totalChunks} chunks`)
    console.log("🔍 Dry run — nothing written to database.")
    return
  }

  // Ingest into database
  const db = getDb()
  let totalChunks = 0

  for (let i = 0; i < parsed.length; i++) {
    const course = parsed[i]!
    const progress = `[${i + 1}/${parsed.length}]`

    // Upsert course
    await db
      .insert(courses)
      .values({
        id: course.id,
        language: course.language,
        stage: course.stage,
        slug: course.slug,
        title: course.title,
        filePath: course.filePath,
        content: course.content,
        sortOrder: course.sortOrder,
      })
      .onConflictDoUpdate({
        target: courses.id,
        set: {
          title: sql`EXCLUDED.title`,
          content: sql`EXCLUDED.content`,
          sortOrder: sql`EXCLUDED.sort_order`,
          updatedAt: sql`NOW()`,
        },
      })

    // Delete existing chunks for this course (re-embed on update)
    await db.delete(courseChunks).where(sql`${courseChunks.courseId} = ${course.id}`)

    if (course.sections.length === 0) {
      console.log(`${progress} ${course.id} — no sections, skipped chunks`)
      continue
    }

    // Generate embeddings for all sections in batch
    const sectionTexts = course.sections.map(
      (s) => `${course.title} — ${s.heading}: ${s.content}`,
    )
    const embeddings = await embedBatch(sectionTexts)

    // Insert chunks with upsert for idempotency
    const chunkValues = course.sections.map((section, idx) => ({
      id: `${course.id}#${section.heading}-${idx}`,
      courseId: course.id,
      section: section.heading,
      content: section.content,
      tokenCount: Math.ceil(section.content.length / 4),
      embedding: embeddings[idx]!,
    }))

    for (const chunk of chunkValues) {
      await db
        .insert(courseChunks)
        .values(chunk)
        .onConflictDoUpdate({
          target: courseChunks.id,
          set: {
            content: sql`EXCLUDED.content`,
            tokenCount: sql`EXCLUDED.token_count`,
            embedding: sql`EXCLUDED.embedding`,
          },
        })
    }

    totalChunks += course.sections.length
    console.log(`${progress} Ingested ${course.id} (${course.sections.length} chunks)`)
  }

  console.log(`\n✅ Done! ${parsed.length} courses, ${totalChunks} chunks ingested.`)
}

main().catch((err) => {
  console.error("❌ Ingestion failed:", err)
  process.exit(1)
})
