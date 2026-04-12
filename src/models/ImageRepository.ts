import { GoogleGenAI, Modality } from "@google/genai";
//import * as fs from "node:fs";
import "dotenv/config";

import { toast } from "sonner";

export async function textToImage(prompt: string) {
  const url =
    "https://ai-text-to-image-generator-flux-free-api.p.rapidapi.com/aaaaaaaaaaaaaaaaaiimagegenerator/quick.php";
  const options = {
    method: "POST",
    headers: {
      "x-rapidapi-key": "da749ae378msh3e9a7b586e88ec9p1dc3d2jsn835c1315de70",
      "x-rapidapi-host":
        "ai-text-to-image-generator-flux-free-api.p.rapidapi.com",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: {
      prompt: "a boy coding in his room",
      style_id: 4,
      size: "1-1",
    },
  };

  try {
    const response = await fetch(url, options);
    const result = await response;

    console.log("The image :", result);
    return result;
  } catch (error: unknown) {
    console.error(error);
    toast.error(error.text);
    return false;
  }
}

export async function textToImageGemini(prompt: string) {
  try {
    const response = await fetch("http://localhost:3000/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: prompt }),
    });

    // Réception de l'image binaire
    const result = await response.blob();
    const url = URL.createObjectURL(result);
    return url;
  } catch (error: unknown) {
    console.error(error);
    toast.error(error.message);
    return false;
  }
}

export async function textToImageGemini2(prompt: string) {
  try {
    const response = await fetch("http://localhost:3000//app//api//gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: prompt }),
    });
    const result = await response.json();

    console.log("The image :", result.text);
    return result;
  } catch (error: unknown) {
    console.error(error);
    toast.error(error.text);
    return false;
  }
}
