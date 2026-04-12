// These are API route handlers for the chat functionality.
// They handle incoming HTTP requests related to chat interactions.
// They work together to stream text using OpenAI's models.
import {
  streamText,
  UIMessage,
  convertToModelMessages,
  ModelMessage,
  tool,
  InferUITools,
  UIDataTypes,
  stepCountIs,
} from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { searchDocuments } from "@/libs/embed/search";

const tools = {
  searchKnowledgeBase: tool({
    description:
      "Search for relevant document chunks in the database based on a query.",
    inputSchema: z.object({
      query: z
        .string()
        .describe("The search query for finding relevant document chunks."),
    }),
    execute: async ({ query }) => {
      try {
        const results = await searchDocuments(query, 3, 0.5);
        if (results.length === 0) {
          return "No relevant documents found.";
        } else {
          return results
            .map((result, index) => `[${index + 1}] ${result.content}`)
            .join("\n\n");
        }
      } catch (error) {
        console.error("Error in searchKnowledgeBase tool:", error);
        return "Failed to search knowledge base";
      }
    },
  }),
};
export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

// La fonction qui correspond à la méthode HTTP POST pour les requêtes de chat POST:
// request: un objet standard du Web (Request) qui représente la requête HTTP entrante (headers, body, méthode, etc.).
export async function POST(request: Request) {
  try {
    /*
    Extraition de "messages" depuis le corps JSON de la requête:
    - Lire le corps de la requête et le convertir depuis JSON en objet JavaScript.
    - On s'attend à ce que le corps contienne un champ "messages" qui est un tableau de messages de chat.
    */
    const { messages }: { messages: ChatMessage[] } = await request.json();

    // Call streamText to get a streaming response from OpenAI and generate a response.
    const result = streamText({
      model: openai("gpt-4.1-mini"),
      messages: await convertToModelMessages(messages),
      tools,
      system: `You are a helpful assistant with access to a knowledge base. When the user asks a question, 
      use the searchKnowledgeBase tool to find relevant information in the knowledge base and include it in your response. 
        Always search before answering if the question might relate to uploaded documents. 
        Base your answers on the search results when available. 
        Give concise answers that correctly answer what the user is asking for. 
        Do not flood them with all the information from the search results.`,
      stopWhen: stepCountIs(2), // Arrêter après 10 étapes de raisonnement (outil + réponse du modèle)
    });

    // Response crée une réponse HTTP avec un flux de texte généré par OpenAI.
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Error in chat POST handler:", error);
    return new Response(`Error processing request: ${error}`, { status: 500 });
  }
}
