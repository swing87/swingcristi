import { GoogleGenAI } from "@google/genai";
import { FusionConfig, ImageStyle } from "../types";
import { MODEL_NAME } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper to strip the data prefix from base64 if present
 */
const cleanBase64 = (data: string) => {
  return data.replace(/^data:image\/\w+;base64,/, "");
};

/**
 * Generates a base scene image from text prompt.
 */
export const generateBaseScene = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [{ text: prompt }]
      },
    });

    // Check for image parts in the response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("未能生成图片，请重试或检查提示词。");
  } catch (error) {
    console.error("Error generating base scene:", error);
    throw error;
  }
};

/**
 * Fuses the product image into the base image.
 */
export const fuseImages = async (
  baseImageBase64: string,
  productImageBase64: string,
  config: FusionConfig
): Promise<string> => {
  try {
    // Construct a prompt that guides the model to fuse the product into the scene
    const promptText = `
      这是一个关于电商产品图合成的任务。
      第一张图是背景场景。
      第二张图是产品素材。
      
      请将第二张图中的产品，自然、完美地融合到第一张图的场景中。
      
      具体要求：
      1. **光影一致性**：必须分析背景图的光线来源（自然光、人造光、色温），并将其应用到产品上，产生正确的投影和高光。
      2. **产品保真**：保持产品的设计细节、材质纹理和品牌标识清晰，不要扭曲产品本身。
      3. **透视匹配**：确保产品在场景中的放置角度和透视关系符合物理规律。
      4. **风格**：图片整体风格应为"${config.style}"。
      5. **画幅**：请生成宽高比为 ${config.aspectRatio} 的图片。
      
      ${config.prompt ? `额外指令：${config.prompt}` : ''}
      
      这是一张高质量的社交媒体电商展示图。
    `;

    const base64Base = cleanBase64(baseImageBase64);
    const base64Product = cleanBase64(productImageBase64);

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png",
              data: base64Base,
            },
          },
          {
            inlineData: {
              mimeType: "image/png",
              data: base64Product,
            },
          },
          {
            text: promptText,
          },
        ],
      },
      config: {
        // Temperature map: 0-100 scale -> 0.0 - 1.0 (approximate range for creativity)
        temperature: config.creativity / 100, 
        // Note: aspectRatio and imageSize are part of imageConfig in some beta versions, 
        // but for standard generateContent with Nano Banana (Flash Image), 
        // we often rely on prompt for aspect ratio or check if specific config is supported.
        // Since 'gemini-2.5-flash-image' supports imageConfig:
        imageConfig: {
           aspectRatio: config.aspectRatio,
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("图片融合失败，未接收到图片数据。");

  } catch (error) {
    console.error("Error blending images:", error);
    throw error;
  }
};