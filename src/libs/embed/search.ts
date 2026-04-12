/**
 * This file contains the search functionality for the RAG chatbot application.
 * It defines a function that takes a search query, generates its embedding, and searches for the most similar document
 * chunks in the database using cosine similarity.
 */

import { cosineDistance, desc, gt, sql } from "drizzle-orm";
import { db } from "@/libs/embed/db-config";
import { documents } from "@/libs/embed/db-schema";
import { generateEmbedding } from "@/libs/embed/embeddings";

// A function that takes a query, generates its embedding, and searches for the most similar document chunks in the database:
export async function searchDocuments(
  query: string,
  limit: number = 5,
  threshold: number = 0.5,
) {
  try {
    const queryEmbedding = await generateEmbedding(query); // we generate the embedding for the search query
    const similarity = sql<number>`1 - (${cosineDistance(documents.embedding, queryEmbedding)})`; // we calculate the cosine similarity between the query embedding and the document embeddings in the database

    const results = await db
      .select({ id: documents.id, content: documents.content, similarity })
      .from(documents)
      .where(gt(similarity, threshold))
      .orderBy(desc(similarity))
      .limit(limit);

    return results;
  } catch (error) {
    console.error("Error searching documents:", error);
    throw new Error("Failed to search documents.");
  }
}
