import { GoogleGenAI, Type } from "@google/genai";
import { FoodAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFoodImage = async (base64Image: string): Promise<FoodAnalysis> => {
  // Remove header if present (e.g., "data:image/jpeg;base64,")
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: "Analyze this image of food. Estimate the nutritional content per serving shown. Be realistic but approximate.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodName: { type: Type.STRING, description: "Name of the dish" },
            calories: { type: Type.NUMBER, description: "Estimated calories (kcal)" },
            carbs: { type: Type.NUMBER, description: "Estimated carbohydrates (g)" },
            protein: { type: Type.NUMBER, description: "Estimated protein (g)" },
            fat: { type: Type.NUMBER, description: "Estimated fat (g)" },
            description: { type: Type.STRING, description: "A very short, encouraging comment about this meal choice." },
          },
          required: ["foodName", "calories", "carbs", "protein", "fat", "description"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as FoodAnalysis;
    }
    throw new Error("No data returned from Gemini");
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};