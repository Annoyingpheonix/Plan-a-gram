import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize client
// We create a function to get the client to ensure we pick up the env var if it's set later or mocked
const getClient = () => new GoogleGenAI({ apiKey });

export const generateMarketingContent = async (
  prompt: string, 
  systemInstruction: string = "You are an expert Instagram Marketing Strategist."
): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");
  
  const ai = getClient();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7, // Creativity balance
      }
    });

    return response.text || "No content generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateJSONContent = async (prompt: string, schema: any): Promise<any> => {
    if (!apiKey) throw new Error("API Key not found");
    const ai = getClient();

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: schema
            }
        });
        
        const text = response.text;
        if (!text) return null;
        return JSON.parse(text);
    } catch (error) {
        console.error("Gemini JSON Error:", error);
        throw error;
    }
}

export const createChatSession = (systemInstruction: string) => {
    const ai = getClient();
    return ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
            systemInstruction
        }
    });
}