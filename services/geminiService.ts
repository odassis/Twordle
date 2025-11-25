import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Language, WordData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

export const generateTargetWord = async (language: Language): Promise<WordData> => {
  const prompt = `
    Generate a random 5-letter common word in ${language}.
    The word must be a valid dictionary word.
    Normalize the word to standard A-Z characters (e.g., replace 'é' with 'e', 'ñ' with 'n').
    Return a JSON object with:
    - 'word': the 5-letter word in uppercase.
    - 'meaning': a short definition in English (max 10 words).
    - 'context': a very short example sentence in ${language} using the word (optional).
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      word: { type: Type.STRING, description: "The 5-letter target word, normalized A-Z, uppercase." },
      meaning: { type: Type.STRING, description: "English definition." },
      context: { type: Type.STRING, description: "Example sentence in target language." },
    },
    required: ["word", "meaning"],
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 1.0, // High temperature for variety
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const data = JSON.parse(text) as WordData;
    // Enforce 5 letters just in case
    if (data.word.length !== 5) {
      console.warn("AI returned non-5-letter word, retrying...", data.word);
      return generateTargetWord(language);
    }
    return data;
  } catch (error) {
    console.error("Error generating word:", error);
    // Fallback for demo stability if API fails completely
    return {
      word: "WORLD",
      meaning: "The earth, together with all of its countries and peoples.",
      context: "Hello World"
    };
  }
};

export const getHintForWord = async (targetWord: string, language: Language): Promise<string> => {
  const prompt = `
    I am playing a word guessing game. The target word is "${targetWord}" in ${language}.
    Give me a helpful hint about the meaning or usage of this word.
    Do NOT include the word itself or any variations of it in the hint.
    Keep it short (max 1 sentence).
    The hint should be in English.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "No hint available.";
  } catch (error) {
    console.error("Error fetching hint:", error);
    return "Could not load hint.";
  }
};