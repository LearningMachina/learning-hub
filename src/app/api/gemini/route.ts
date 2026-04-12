import { GoogleGenAI, Modality } from "@google/genai";
import * as fs from "node:fs";
import "dotenv/config";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const data = await req.json();
  const prompt = data.prompt || "Boy coding in his room";

  try {
    // Generate content using the provided prompt
    const response = await genAI.models.generateImages({
      model: "imagen-4.0-generate-001", //"imagen-3.0-generate-002"
      prompt: prompt,
      config: {
        numberOfImages: 1,
      },
    });

    const generatedImage = response.generatedImages[0];
    let imgBytes = generatedImage.image.imageBytes;
    const buffer = Buffer.from(imgBytes, "base64");
    const d = new Date().toISOString().replaceAll(":", "-");
    fs.writeFileSync(`./public/images-gen-ai/imagen-image-ai-${d}.png`, buffer);
    console.log("Image saved as gemini-native-image.png");

    return new NextResponse(buffer, {
      headers: {
        "Content-Type":
          generatedImage.image.mimeType || "image/png" || "image/jpeg",
      },
      status: 201,
    });
  } catch (error: unknown) {
    console.error("Error generating Image:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
