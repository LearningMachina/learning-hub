"use server";

import { PDFParse } from "pdf-parse";
import { db } from "@/libs/embed/db-config";
import { documents } from "@/libs/embed/db-schema";
import { generateEmbeddings } from "@/libs/embed/embeddings";
import { chunkContent } from "@/libs/embed/chunking";

// A function that processes pdfs:
export async function processPdfFile(formData: FormData) {
  try {
    const file = formData.get("pdf") as File;
    const arrayBuffer = await file.arrayBuffer(); // we convert the file to an array buffer
    //const arrayBuffer = Buffer.from(arrayBuffer); // we convert the array buffer to a Node.js Buffer, which is what pdf-parse expects
    const uint8 = new Uint8Array(arrayBuffer);
    const pdfData = await new PDFParse(uint8).getText(); // we use pdf-parse to extract the text content from the PDF file

    if (!pdfData.text || pdfData.text.trim().length === 0) {
      return { success: false, error: "No text found in the uploaded PDF." };
    }

    const chunks = await chunkContent(pdfData.text); // we split the text content into smaller chunks
    const embeddings = await generateEmbeddings(chunks); // we generate embeddings for each chunk using the OpenAI API

    // Prepare the data to be inserted into the database
    const records = chunks.map((chunk, index) => ({
      content: chunk,
      embedding: embeddings[index],
    }));

    await db.insert(documents).values(records); // we insert the chunks and their corresponding embeddings into the database
    return {
      success: true,
      message: `Created ${records.length} document chunks with embeddings.`,
    };
  } catch (error) {
    console.error("Error processing PDF file:", error);
    return { success: false, error: "Failed to process PDF file." };
  }
}
