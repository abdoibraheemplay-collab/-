import { GoogleGenAI, Type } from "@google/genai";
import { AspectRatio, CopywritingResult, AdAnalysis } from "../types";

// Ensure API key is present
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Translates text between Arabic and English.
 */
export const translateText = async (text: string, targetLang: 'ar' | 'en'): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");
  
  const systemInstruction = `You are a professional translator. Translate the following text to ${targetLang === 'ar' ? 'Arabic' : 'English'}. Keep the meaning precise. Output ONLY the translated text.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: text,
    config: { systemInstruction },
  });

  return response.text?.trim() || text;
};

/**
 * Enhances a short user prompt into a detailed artistic description.
 */
export const enhancePrompt = async (shortPrompt: string, style: string, lang: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  const systemInstruction = `You are an expert Creative Director for major advertising agencies.
  Your task is to take a user's basic idea and selected style, and rewrite it into a highly detailed image generation prompt for a world-class advertisement.
  
  CRITICAL INSTRUCTION: The prompt must emphasize that the MAIN PRODUCT subject from the input image MUST BE PRESERVED. The changes should only affect the background, lighting, and atmosphere unless the user specifically asks to modify the product itself.
  
  Focus on lighting (studio, cinematic), texture, composition (rule of thirds, golden ratio), and product placement.
  The user's language is ${lang === 'ar' ? 'Arabic' : 'English'}.
  Translate artistic concepts to English for the image generator.
  OUTPUT ONLY THE ENGLISH PROMPT.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Idea: "${shortPrompt}". Style: "${style}". Create a pro ad prompt.`,
    config: { systemInstruction },
  });

  return response.text || shortPrompt;
};

/**
 * Enhances a post-generation edit command.
 */
export const enhanceEditCommand = async (rawCommand: string, lang: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  const systemInstruction = `You are an expert image editor. Convert the user's edit request into a precise instruction for an AI editing model.
  User Language: ${lang === 'ar' ? 'Arabic' : 'English'}.
  
  Specific Rules:
  1. **Text Overlays**: If the user asks to add text, ensure the prompt explicitly states: "Render the text '[TEXT]' in [COLOR] [STYLE] font at [POSITION]". Use contrast to ensure readability.
  2. **General Edits**: Keep instructions precise and visual.
  
  Output: English instruction only.
  Example Input: "Add text Sale in red at top" -> Output: "Render the text 'SALE' in bold red typography at the top center of the image, ensuring high contrast and visibility."`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Command: "${rawCommand}". Refine this.`,
    config: { systemInstruction },
  });

  return response.text || rawCommand;
};

/**
 * Generates marketing copy (Headline, Body, CTA) from text context.
 */
export const generateAdCopy = async (
  context: string,
  tone: string,
  dialect: string
): Promise<CopywritingResult> => {
  if (!apiKey) throw new Error("API Key missing");

  const systemInstruction = `You are a world-class Creative Copywriter and Social Media Expert (Human-level).
  Your goal is to write highly engaging, natural, and persuasive advertising copy that sells.
  
  STRICT DIALECT & LANGUAGE RULES:
  Target Dialect: "${dialect}"
  
  1. **Egyptian Dialect (Ammiya)**: 
     - You MUST write in authentic Egyptian slang/colloquial Arabic. 
     - Use local expressions (e.g., "عشان", "ده", "مش", "كده", "يا بلاش", "الحق العرض"). 
     - It must sound like a friendly conversation in Cairo, NOT a formal news report.
     
  2. **Arabic (Fusha / MSA)**: 
     - You MUST write in strict Modern Standard Arabic. 
     - Use elegant, grammatical, and professional vocabulary. 
     - NO slang allowed.
     
  3. **English**: 
     - Use fluent, professional, or witty English based on the selected tone.

  GENERAL RULES:
  - **NO AI ROBOTIC LANGUAGE.** Avoid generic fluff like "Unleash the power". Be specific and human.
  - **USE EMOJIS.** Use relevant, attractive emojis to make the text pop 🤩🔥✨.
  - Match the TONE: ${tone}.
  
  Input Context: "${context}"
  
  Return JSON: { "headline": "...", "body": "...", "cta": "..." }`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: "Generate the ad copy now.",
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          body: { type: Type.STRING },
          cta: { type: Type.STRING },
        }
      }
    },
  });

  const text = response.text;
  if (!text) throw new Error("Failed to generate copy");
  
  try {
    return JSON.parse(text) as CopywritingResult;
  } catch (e) {
    return { headline: "Error", body: text, cta: "Try Again" };
  }
};

/**
 * Generates marketing copy (Headline, Body, CTA) directly from an image.
 */
export const generateAdCopyFromImage = async (
  base64Image: string,
  mimeType: string,
  tone: string,
  dialect: string
): Promise<CopywritingResult> => {
  if (!apiKey) throw new Error("API Key missing");

  const systemInstruction = `You are an expert advertising copywriter.
  Analyze the uploaded product image to detect the product type automatically.
  Generate a marketing text specifically for this product.
  
  Requirements:
  - Language/Dialect: ${dialect}
  - Tone/Style: ${tone}
  - Text must describe the product clearly based on visual analysis, highlight its main features, and be suitable for social media ads.
  - Include relevant emojis to make the text engaging 🤩🔥.
  - Do not write generic company slogans; describe THIS specific product visible in the image.
  
  Output: Return valid JSON with "headline", "body", and "cta".`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', // Vision model
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: mimeType } },
        { text: "Analyze the product and generate ad copy." }
      ]
    },
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          body: { type: Type.STRING },
          cta: { type: Type.STRING },
        }
      }
    },
  });

  const text = response.text;
  if (!text) throw new Error("Failed to generate copy from image");
  
  try {
    return JSON.parse(text) as CopywritingResult;
  } catch (e) {
    return { headline: "Error", body: text || "Failed to parse", cta: "Try Again" };
  }
};

/**
 * Analyzes an image to extract a prompt.
 */
export const analyzeImageForPrompt = async (
  base64Image: string,
  mimeType: string,
  lang: string
): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  const systemInstruction = `You are an expert AI Prompt Engineer and Visual Analyst.
  Your task is to analyze the uploaded image and reverse-engineer a highly detailed text prompt that could be used to recreate this exact style and composition.
  
  Extract and weave the following details into a cohesive, professional prompt (in English):
  1. **Primary Objects:** Describe the main subject, its texture, material, and key features in detail.
  2. **Color Palette:** Identify the dominant colors, accent colors, and color harmony (e.g., teal and orange, monochrome, pastel).
  3. **Lighting:** Describe the lighting setup (e.g., cinematic, softbox, neon, natural window light, hard shadows).
  4. **Artistic Style:** Identify the style (e.g., Cyberpunk, Minimalist, Pixar 3D, Photorealistic, Oil Painting).
  5. **Composition:** Note the camera angle, framing (wide, macro), and depth of field.
  
  Output ONLY the final prompt text. Do not output the list or labels. The output should be ready to copy-paste into an image generator.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: mimeType } },
        { text: "Analyze this image and generate the prompt." }
      ]
    },
    config: { systemInstruction }
  });

  return response.text?.trim() || "Failed to analyze image.";
};

/**
 * Analyzes an ad for effectiveness (Score, Strengths, Improvements).
 */
export const analyzeAdQuality = async (
  base64Image: string,
  mimeType: string,
  lang: string
): Promise<AdAnalysis> => {
  if (!apiKey) throw new Error("API Key missing");

  const prompt = `Analyze this advertising image.
  Provide:
  1. A score from 0 to 10 (integer) based on visual appeal and marketing effectiveness.
  2. A list of 2-3 key strengths.
  3. A list of 2-3 specific improvements.
  Language: ${lang === 'ar' ? 'Arabic' : 'English'}.
  Return JSON.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', // Using vision capabilities
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: mimeType } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to analyze ad");

  try {
    return JSON.parse(text) as AdAnalysis;
  } catch (e) {
    return { score: 0, strengths: [], improvements: [] };
  }
};

/**
 * Generates a poster.
 */
export const generatePoster = async (
  images: { base64: string, mimeType: string }[],
  prompt: string,
  aspectRatio: AspectRatio,
  isAutoMode: boolean = false
): Promise<{ base64: string; mimeType: string }> => {
  if (!apiKey) throw new Error("API Key missing");

  const model = 'gemini-2.5-flash-image';
  
  // Construct a strict prompt that emphasizes product preservation
  let fullPrompt = "";

  if (isAutoMode) {
    fullPrompt = `Role: World-class Product Photographer and Ad Designer.
    Task: Create a stunning high-end advertisement featuring the provided product.
    
    CRITICAL RULES:
    1. **PRESERVE THE PRODUCT:** You MUST NOT change the shape, structure, color, or text of the input product. It must look exactly like the original.
    2. **BACKGROUND & LIGHTING:** Generate a background and lighting environment that elevates the product.
    3. **CONTEXT:** Use this user idea as inspiration: "${prompt || 'Luxury and high-quality presentation'}".
    
    If the prompt asks to change the product (e.g. "make the bottle red"), only then are you allowed to modify it. Otherwise, keep it 100% original.`;
  } else {
    fullPrompt = `Create a high-quality advertising poster using these product assets.
    
    CRITICAL RULES:
    1. **PRESERVE THE PRODUCT:** Do not alter the product's structure, color, or details unless explicitly instructed.
    2. **SCENE:** ${prompt}.
    3. **QUALITY:** Ensure photorealistic lighting and shadows that respect the product's original form.`;
  }

  const parts: any[] = images.map(img => ({
    inlineData: { data: img.base64, mimeType: img.mimeType }
  }));
  parts.push({ text: fullPrompt });

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts },
    config: { imageConfig: { aspectRatio } },
  });

  const contentParts = response.candidates?.[0]?.content?.parts;
  if (contentParts) {
    for (const part of contentParts) {
      if (part.inlineData && part.inlineData.data) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType || 'image/png',
        };
      }
    }
  }
  throw new Error("No image generated.");
};

/**
 * Edits an image (used for both poster editing and asset auto-enhance).
 */
export const editImage = async (
  base64Image: string,
  mimeType: string,
  editInstruction: string
): Promise<{ base64: string; mimeType: string }> => {
  if (!apiKey) throw new Error("API Key missing");

  const model = 'gemini-2.5-flash-image';
  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: mimeType } },
        { text: editInstruction },
      ],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts;
  if (parts) {
    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType || 'image/png',
        };
      }
    }
  }
  throw new Error("No edited image generated.");
};