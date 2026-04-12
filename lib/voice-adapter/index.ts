import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import { toString } from "mdast-util-to-string"
import type {
  Root,
  Content,
  List,
  ListItem,
  Code,
  InlineCode,
  Paragraph,
  Heading,
  Link,
  Image,
  Blockquote,
  Table,
  ThematicBreak,
} from "mdast"

type MdastNode = Root | Content

const ORDINALS = [
  "",
  "First",
  "Second",
  "Third",
  "Fourth",
  "Fifth",
  "Sixth",
  "Seventh",
  "Eighth",
  "Ninth",
  "Tenth",
]

const ABBREVIATIONS: [RegExp, string][] = [
  [/\be\.g\./gi, "for example"],
  [/\bi\.e\./gi, "that is"],
  [/\betc\./gi, "and so on"],
  [/\bvs\./gi, "versus"],
]

const SIMPLE_IDENTIFIER_RE = /^\w+$/

/** Max length for inline code to attempt verbalization instead of replacement */
const VERBALIZE_MAX_LENGTH = 40

/** Symbol → spoken word mappings for code verbalization (order matters: longest match first) */
const CODE_SYMBOLS: [RegExp, string][] = [
  [/===/g, " equals "],
  [/!==/g, " not equals "],
  [/==/g, " equals "],
  [/!=/g, " not equals "],
  [/=>/g, " arrow "],
  [/<=/g, " less than or equal to "],
  [/>=/g, " greater than or equal to "],
  [/\+/g, " plus "],
  [/\*\*/g, " power "],
  [/\*/g, " times "],
  [/%/g, " modulo "],
  [/(?<=\s)-(?=\s)|^-$|(?<=\s)-$|^-(?=\s)/g, " minus "],
  [/</g, " less than "],
  [/>/g, " greater than "],
  [/\(\)/g, ""],
  [/\./g, " dot "],
  [/[[\]{}()]/g, ""],
  [/["'`]/g, ""],
  [/(?<!\w)\/(?!\w)/g, " divided by "],
  [/\s+/g, " "],
]

/**
 * Try to convert short inline code into speakable text.
 * Returns null if the code is too complex to verbalize.
 */
function verbalizeCode(code: string): string | null {
  if (code.length > VERBALIZE_MAX_LENGTH) return null

  let result = code
  for (const [pattern, replacement] of CODE_SYMBOLS) {
    result = result.replace(pattern, replacement)
  }
  result = result.trim()

  // If the result is mostly words now, it's speakable
  // Reject if it still contains non-word non-space characters (except hyphens/commas)
  if (/[^ \w,\-]/.test(result)) return null
  if (!result) return null

  return result
}

/**
 * Extract meaningful identifiers from code that can't be directly verbalized.
 * Splits on separators (::, ->, ., /), strips arguments and operators,
 * and returns a space-separated string of identifier names.
 * Returns null if nothing meaningful can be extracted.
 */
function extractIdentifiers(code: string): string | null {
  let cleaned = code
    .replace(/\(.*?\)/g, "")        // strip parenthesized arguments
    .replace(/\[.*?\]/g, "")        // strip bracket indexing
    .replace(/[<>]/g, "")           // strip angle brackets
    .replace(/["'`]/g, "")          // strip quotes
    .replace(/\d+\.\.\d+/g, "")    // strip range literals like 1..100

  // Split on common code separators
  const parts = cleaned
    .split(/[:]{2}|->|[.\/]/)
    .map((p) => p.replace(/[^a-zA-Z0-9_]/g, "").trim())
    .filter((p) => p.length > 0)

  if (parts.length === 0) return null

  // Convert snake_case/camelCase to readable words
  const spoken = parts
    .map((p) =>
      p
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .toLowerCase(),
    )
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()

  // Too short or too many words = not useful
  if (!spoken || spoken.length < 2 || spoken.split(" ").length > 8) return null

  return spoken
}

/**
 * Transform markdown text into speech-friendly text for TTS engines.
 */
export function toVoiceText(markdown: string): string {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown)
  let codeBlockCounter = 0

  function visitChildren(
    node: { children: MdastNode[] },
    parentChildren?: MdastNode[],
  ): string {
    const parts: string[] = []
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i]!
      parts.push(visit(child, node.children, i))
    }
    return parts.join("")
  }

  function visit(
    node: MdastNode,
    siblings?: MdastNode[],
    index?: number,
  ): string {
    switch (node.type) {
      case "root":
        return visitChildren(node as Root)

      case "text":
        return node.value

      case "break":
        return " "

      case "paragraph":
        return visitChildren(node as Paragraph) + "\n\n"

      case "heading":
        return visitChildren(node as Heading) + ".\n\n"

      case "emphasis":
      case "strong":
      case "delete":
        return visitChildren(node as { children: MdastNode[] })

      case "link":
        return visitChildren(node as Link)

      case "image": {
        const img = node as Image
        const alt = img.alt ?? ""
        return alt ? `There is an image: ${alt}.` : "There is an image."
      }

      case "blockquote":
        return visitChildren(node as Blockquote)

      case "thematicBreak":
        return ""

      case "table":
        return "See the table in the chat.\n\n"

      case "html":
        return ""

      case "code": {
        codeBlockCounter++
        return `See example ${codeBlockCounter} in the chat.\n\n`
      }

      case "inlineCode": {
        const ic = node as InlineCode
        // Tier 1: simple identifier — keep as-is
        if (SIMPLE_IDENTIFIER_RE.test(ic.value)) {
          return ic.value
        }
        // Tier 2: short code — try symbol-to-word verbalization
        const verbalized = verbalizeCode(ic.value)
        if (verbalized) {
          return verbalized
        }
        // Tier 3: extract meaningful identifiers from complex code
        const extracted = extractIdentifiers(ic.value)
        if (extracted) {
          return extracted
        }
        // Tier 4: omit entirely — the surrounding sentence provides context
        return ""
      }

      case "list":
        return visitList(node as List, siblings, index)

      case "listItem":
        return visitChildren(node as ListItem)

      default:
        if ("children" in node) {
          return visitChildren(node as { children: MdastNode[] })
        }
        if ("value" in node) {
          return (node as { value: string }).value
        }
        return ""
    }
  }

  function getListItemText(item: ListItem): string {
    // Collect text from the list item's children, trimming trailing newlines
    const parts: string[] = []
    for (let i = 0; i < item.children.length; i++) {
      const child = item.children[i]!
      let text = visit(child, item.children, i)
      // Remove trailing newlines from paragraphs within list items
      text = text.replace(/\n+$/, "")
      parts.push(text)
    }
    return parts.join(" ").trim()
  }

  function visitList(
    node: List,
    siblings?: MdastNode[],
    index?: number,
  ): string {
    const items = node.children as ListItem[]

    if (node.ordered) {
      return visitOrderedList(items, node.start ?? 1)
    }
    return visitBulletList(items, siblings, index)
  }

  function visitOrderedList(items: ListItem[], start: number): string {
    const parts: string[] = []
    for (let i = 0; i < items.length; i++) {
      const num = start + i
      const text = getListItemText(items[i]!)
      // Lowercase the first character of the item text
      const lowerText = text.charAt(0).toLowerCase() + text.slice(1)
      // Remove trailing period if present so we can add our own
      const cleanText = lowerText.replace(/\.\s*$/, "")

      let prefix: string
      if (num >= 1 && num <= 10) {
        prefix = ORDINALS[num]!
      } else {
        prefix = `Step ${num}`
      }
      parts.push(`${prefix}, ${cleanText}.`)
    }
    return parts.join(" ") + "\n\n"
  }

  function visitBulletList(
    items: ListItem[],
    siblings?: MdastNode[],
    index?: number,
  ): string {
    const hasContextSentence = checkPrecedingContext(siblings, index)

    const formattedItems = items.map((item) => {
      const text = getListItemText(item)
      // Replace leading **bold**: with "bold —" for speech-friendly formatting
      const processed = text.replace(
        /^(\*\*[^*]+\*\*|([A-Z][^:]*)):\s*/,
        (_match, group) => {
          // The bold markers are already stripped by visit(), so this handles
          // the case where the text comes through as "Bold text: rest"
          return ""
        },
      )
      return text
    })

    // Build speech-friendly bullet items with semicolons
    const joined = joinWithSemicolons(formattedItems)

    if (hasContextSentence) {
      return joined + "\n\n"
    }
    return `Here are a few points: ${joined}\n\n`
  }

  function checkPrecedingContext(
    siblings?: MdastNode[],
    index?: number,
  ): boolean {
    if (!siblings || index === undefined || index === 0) return false
    const prev = siblings[index - 1]
    if (!prev) return false
    const prevText = toString(prev).trim()
    return prevText.endsWith(":")
  }

  function joinWithSemicolons(items: string[]): string {
    if (items.length === 0) return ""
    if (items.length === 1) return items[0]!

    // Remove trailing periods from items for joining
    const cleaned = items.map((item) => item.replace(/\.\s*$/, "").trim())

    if (cleaned.length === 2) {
      return `${cleaned[0]}; and ${cleaned[1]}.`
    }

    const allButLast = cleaned.slice(0, -1)
    const last = cleaned[cleaned.length - 1]
    return `${allButLast.join("; ")}; and ${last}.`
  }

  let result = visitChildren(tree)

  // Apply abbreviation replacements
  for (const [pattern, replacement] of ABBREVIATIONS) {
    result = result.replace(pattern, replacement)
  }

  // Final cleanup
  result = result
    // Collapse multiple blank lines into one
    .replace(/\n{3,}/g, "\n\n")
    // Collapse multiple spaces
    .replace(/ {2,}/g, " ")
    // Fix double periods
    .replace(/\.{2,}/g, ".")
    // Fix period after colon (e.g. "heading:" becomes "heading:." -> "heading:")
    .replace(/:\./g, ":")
    // Trim trailing whitespace on lines
    .replace(/[ \t]+\n/g, "\n")
    // Trim overall
    .trim()

  return result
}
