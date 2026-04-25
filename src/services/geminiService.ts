/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, Product } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getFashionRecommendations(user: UserProfile, products: Product[]): Promise<string[]> {
  const prompt = `
    Basado en el perfil del usuario:
    Nombre: ${user.name}
    Estilo Favorito: ${user.preferences.style}
    Colores: ${user.preferences.colors.join(', ')}
    Intereses: ${user.preferences.interests.join(', ')}

    Y nuestro catálogo colombiano:
    ${products.map(p => `- ${p.name} (ID: ${p.id}): ${p.description}`).join('\n')}

    Por favor, selecciona exactamente los IDs de los 2 productos que mejor se adapten a este usuario y explica brevemente por qué (en una sola oración por producto).
    Responde en formato JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productId: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["productId", "reason"]
              }
            }
          },
          required: ["recommendations"]
        }
      }
    });

    const data = JSON.parse(response.text || '{"recommendations": []}');
    return data.recommendations;
  } catch (error) {
    console.error("Error fetching AI recommendations:", error);
    return [];
  }
}
