
import { GoogleGenAI } from "@google/genai";
import { EditMode } from "../types";

export const transformImage = async (
  base64Image: string,
  mimeType: string,
  mode: EditMode
): Promise<string> => {
  // Initialize AI client using the provided environment API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Use gemini-2.5-flash-image which is optimized for high-quality image editing
  const model = 'gemini-2.5-flash-image';
  const data = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: data,
              mimeType: mimeType,
            },
          },
          {
            text: "ACT AS AN EXPERT IMAGE SEGMENTATION ENGINE. TASK: Extract the main subject and remove EVERY other pixel. The output MUST be a high-definition PNG with a 100% transparent background (alpha channel). Do not include any shadows, white borders, or background remnants. Only the subject should remain. Return the base64 encoded PNG data.",
          },
        ],
      },
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("AI tasvirni qayta ishlay olmadi. Iltimos, boshqa rasm yuklab ko'ring.");
    }

    // Iterate through response parts to find the image data
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("AI'dan tasvir ma'lumotlari qaytmadi.");
  } catch (error: any) {
    console.error("Gemini Background Removal Error:", error);
    // Handle potential API key or safety filter errors gracefully
    throw new Error(error.message || "Xatolik yuz berdi. Iltimos, API kalitini tekshiring yoki qaytadan urinib ko'ring.");
  }
};
