/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile } from "../types";

const PROXY_URL = "/api/check-user";

export async function checkUserInN8N(documentId: string): Promise<Partial<UserProfile> | null> {
  try {
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ documentId }),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Error al conectar con el servicio de validación');
    }

    const data = await response.json();
    
    // Asumimos que si n8n devuelve datos del usuario, es que existe
    // El formato esperado es { name: string, email: string, preferences: { style: string } }
    if (data && (data.name || data.email)) {
      return data;
    }

    return null;
  } catch (error) {
    console.error("N8N Webhook Error:", error);
    return null;
  }
}
