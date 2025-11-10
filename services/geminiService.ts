
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully.
  // For this context, we assume the key is present.
  console.warn("API_KEY not found in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const model = 'gemini-2.5-flash';

const systemInstruction = `Você é um técnico especialista em impressoras altamente qualificado. Sua tarefa é analisar a descrição de um problema fornecida pelo usuário e gerar um diagnóstico técnico claro e uma recomendação de serviço profissional. 
Seja direto, técnico e preciso. Formate sua resposta em duas seções claras: 'Diagnóstico:' e 'Recomendação:'.`;

export const generateAnalysis = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.5,
        topP: 1,
        topK: 32,
      },
    });

    const text = response.text;
    if (!text) {
        throw new Error("A resposta da IA está vazia.");
    }

    return text.trim();
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Não foi possível se comunicar com a IA. Verifique sua chave de API e a conexão.");
  }
};
