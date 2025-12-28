
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { WordAnalysis, TestType, QuizQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getCollocations(word: string, testType: TestType): Promise<WordAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the word "${word}" for ${testType} test takers. Focus on academic collocations essential for high scores in writing and reading. Also provide 5 related academic words that often appear in similar contexts in the ${testType} test.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          testType: { type: Type.STRING },
          collocations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phrase: { type: Type.STRING },
                type: { type: Type.STRING },
                definition: { type: Type.STRING },
                example: { type: Type.STRING },
                context: { type: Type.STRING }
              },
              required: ["phrase", "type", "definition", "example", "context"]
            }
          },
          usageAdvice: { type: Type.STRING },
          relatedSuggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "5 related academic words or collocations for further study"
          }
        },
        required: ["word", "testType", "collocations", "usageAdvice", "relatedSuggestions"]
      }
    }
  });

  return JSON.parse(response.text) as WordAnalysis;
}

export async function generateSpeech(text: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say clearly and naturally: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
}

export async function generatePracticeQuiz(wordAnalysis: WordAnalysis): Promise<QuizQuestion[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate 3 fill-in-the-blank quiz questions based on these collocations for ${wordAnalysis.word}: ${JSON.stringify(wordAnalysis.collocations)}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            sentence: { type: Type.STRING, description: "Sentence with a blank marked as ____" },
            options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "4 options including the correct collocation" },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["sentence", "options", "correctAnswer", "explanation"]
        }
      }
    }
  });

  return JSON.parse(response.text) as QuizQuestion[];
}
