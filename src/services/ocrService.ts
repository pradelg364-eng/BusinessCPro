import { GoogleGenAI, Type } from "@google/genai";
import { BusinessCase } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const businessCaseSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Name of the project" },
    description: { type: Type.STRING, description: "Brief description" },
    businessUnit: { type: Type.STRING },
    marketSegment: { type: Type.STRING },
    classification: { type: Type.STRING, description: "Adaptation, Derivative, or Platform" },
    marketConfidenceIndex: { type: Type.NUMBER, description: "1-10" },
    financialData: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          year: { type: Type.NUMBER },
          volume: { type: Type.NUMBER },
          unitPrice: { type: Type.NUMBER },
          cannibalization: { type: Type.NUMBER },
          synergySales: { type: Type.NUMBER },
          variableCosts: { type: Type.NUMBER },
          rdDisbursements: { type: Type.NUMBER },
          marketingExpenses: { type: Type.NUMBER },
          capexStandard: { type: Type.NUMBER },
          capexSpecial: { type: Type.NUMBER },
        }
      }
    }
  },
  required: ["name", "classification", "financialData"]
};

export const parseBusinessCaseFromImage = async (base64Image: string, mimeType: string): Promise<Partial<BusinessCase>> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: "Extract the business case data from this image. If some fields are missing, provide reasonable defaults based on the context or leave them as 0. Ensure the classification is one of: 'Adaptation', 'Derivative', 'Platform'.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: businessCaseSchema,
    },
  });

  try {
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    throw new Error("Failed to extract data from image");
  }
};
