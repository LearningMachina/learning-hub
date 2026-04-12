import { embed, embedMany } from "ai";
import { openai } from "@ai-sdk/openai";

// Get the embedding for a single text, the search queries:
export async function generateEmbedding(text: string) {
  try {
    const input = text.replace("\n", " ");

    const result = await embed({
      model: openai.textEmbeddingModel("text-embedding-3-small"),
      value: text,
    });

    return result.embedding;
  } catch (error) {
    console.error("Error getting embedding:", error);
    throw error;
  }
}

// Get the embeddings for multiple texts, the documents to be stored in the database:
export async function generateEmbeddings(texts: string[]) {
  try {
    const inputs = texts.map((text) => text.replace("\n", " "));

    const results = await embedMany({
      model: openai.textEmbeddingModel("text-embedding-3-small"),
      values: inputs,
    });

    return results.embeddings;
  } catch (error) {
    console.error("Error getting embeddings:", error);
    throw error;
  }
}
