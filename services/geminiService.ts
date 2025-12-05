import { GoogleGenAI, Modality } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper for decoding audio (client-side only logic)
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export const generateTextContent = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a creative Persian AI assistant. You help generate business ideas, social media content plans, and book summaries. Always answer in Persian language (Farsi). Your tone should be professional yet warm and engaging. Format your response with clear Markdown headers and bullet points.",
      }
    });
    return response.text || "خطایی در دریافت پاسخ رخ داد.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateScenario = async (previousContent: string, duration: string): Promise<string> => {
    try {
      const prompt = `
      با توجه به محتوای زیر که قبلاً تولید شده است:
      
      """
      ${previousContent.slice(0, 4000)}
      """
      
      لطفاً یک سناریو کامل و دیالوگ (نمایشنامه) برای ساخت ویدیو یا پادکست بر اساس این ایده بنویس.
      مدت زمان مورد نظر: ${duration}.
      
      فرمت خروجی:
      - تفکیک صحنه‌ها (Scene) یا بخش‌ها.
      - دیالوگ‌های دقیق بین افراد (یا تک‌گویی).
      - دستورات صحنه (مثلاً: موزیک ملایم پخش شود، دوربین زوم کند).
      - لحن صحبت جذاب و گیرا باشد.
      `;
  
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction: "You are a professional screenwriter and content strategist. Write detailed scripts in Persian.",
        }
      });
      return response.text || "خطایی در تولید سناریو رخ داد.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  };

export const generatePodcastAudio = async (scriptText: string): Promise<ArrayBuffer> => {
  try {
    // Limit script length for TTS demo purposes
    const truncatedScript = scriptText.slice(0, 1000); 

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: truncatedScript }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, 
            },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data returned");
    }

    const audioBytes = decode(base64Audio);
    return audioBytes.buffer;
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
};