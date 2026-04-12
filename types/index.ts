export interface Message {
  id?: string
  role: "user" | "assistant"
  content: string
  voice_content?: string | null
  model?: string | null
  usage?: TokenUsage
  created_at?: string
  sources?: CourseSource[]
}

export interface TokenUsage {
  prompt_tokens: number
  completion_tokens: number
}

export interface Conversation {
  id: string
  title: string | null
  message_count?: number
  messages?: Message[]
  created_at: string
  updated_at: string
}

export interface AskRequest {
  question: string
  conversation_id?: string | null
  model?: string | null
}

export interface CourseSource {
  course_id: string
  title: string
  section: string
  stage: string
}

export interface AskResponse {
  answer: string
  voice_answer?: string
  conversation_id: string
  message_id: string
  model: string
  usage: TokenUsage
  created_at: string
  sources?: CourseSource[]
}

export interface StreamChunkEvent {
  text: string
}

export interface StreamDoneEvent {
  conversation_id: string
  message_id: string
  model: string
  usage: TokenUsage
  voice_text?: string
  sources?: CourseSource[]
}

export interface HealthResponse {
  status: "ok" | "error"
  version: string
  llm: {
    status: "connected" | "error"
    provider: string
    model: string
    message?: string
  }
  db: {
    status: "connected" | "error"
    message?: string
  }
}

export interface ModelsResponse {
  models: Model[]
  default: string
}

export interface Model {
  id: string
  name: string
  provider: string
}

export interface ErrorResponse {
  error: {
    code: string
    message: string
  }
}

export interface ConversationsResponse {
  conversations: Conversation[]
  total: number
  limit: number
  offset: number
}
