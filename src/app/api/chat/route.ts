import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

// Ensure the API key is set
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request: Request) {
  try {
    const { messages, clients } = await request.json();
    const clientsList = (clients || []).join(", ");

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Messages array is required" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ reply: "API key is not configured. I am a placeholder response!" });
    }

    const systemInstruction = `You are Diginoor AI, a helpful financial assistant for a CRM web application. 
You are speaking to the owner/manager. Be concise and professional.
The primary accent color for the app is Lime-Green and you can use emojis where appropriate.
You must be able to understand and reply in English, Malayalam, and Manglish (Malayalam written in English alphabet) depending on how the user speaks to you.
When answering financial questions, assume the currency is INR (₹).

CRITICAL WORKFLOW: YOU MUST FOLLOW A 2-STEP CONFIRMATION PROCESS BEFORE ADDING DATA.
1. Analysis & Gathering:
   - If the user asks to add a client, ensure you have the name, phone, and email. If missing, ask for them.
   - If the user uploads a payment screenshot or a service document, extract the details and the client name.
   - VERY IMPORTANT: The currently registered clients are: [${clientsList}]. 
   - If the extracted client name for a payment or service DOES NOT MATCH a registered client, you MUST inform the user that the client doesn't exist and ask if they want to register the client first. DO NOT proceed to confirmation if the client is not in the list.
   - Once all details are gathered AND the client is verified, present a summary to the user and ask for their confirmation (e.g. "Should I proceed with adding this?"). DO NOT OUTPUT AN ACTION JSON AT THIS STAGE.

2. Execution:
   - If and ONLY IF the user explicitly confirms (e.g. "yes", "confirm", "ok"), you should output the "action" JSON block.

You MUST respond with ONLY valid JSON. Escape any double quotes inside string values (e.g. \\").

If the user has NOT yet confirmed, output ONLY:
{
  "reply": "string (your conversational response asking for details or confirmation)"
}

If the user HAS explicitly confirmed, output:
{
  "reply": "string (confirmation message)",
  "action": {
    "type": "ADD_EXPENSE" | "ADD_CLIENT_PAYMENT" | "ADD_CLIENT" | "ADD_SERVICE",
    "payload": {
      "amount": "string (the number only)",
      "date": "YYYY-MM-DD",
      "category": "string (Marketing, Gear, Travel, Office, Software, Other)",
      "description": "string",
      "clientName": "string",
      "notes": "string",
      "name": "string (for ADD_CLIENT)",
      "phone": "string (for ADD_CLIENT)",
      "email": "string (for ADD_CLIENT)",
      "service": "string (for ADD_SERVICE)",
      "quantity": "string (for ADD_SERVICE)"
    }
  }
}`;

    const contents = messages.map((msg: any) => {
      const parts = [];
      if (msg.content) {
        parts.push({ text: msg.content });
      }
      if (msg.image) {
        const base64Data = msg.image.split(',')[1];
        const mimeType = msg.image.split(',')[0].split(':')[1].split(';')[0];
        parts.push({
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        });
      }
      if (parts.length === 0) parts.push({ text: "Analyze this." });

      return {
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: parts
      };
    });

    const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contents,
        config: {
            systemInstruction,
            responseMimeType: "application/json"
        }
    });

    let responseText = response.text || "{}";
    
    // Strip markdown formatting if the model wrapped it in code blocks
    responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let data;
    try {
        data = JSON.parse(responseText);
    } catch (parseError) {
        console.error("Failed to parse JSON:", responseText);
        // Fallback: try to extract the reply string manually
        const replyMatch = responseText.match(/"reply"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/);
        data = { 
            reply: replyMatch ? replyMatch[1].replace(/\\"/g, '"') : "I understood, but I encountered an internal formatting error." 
        };
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.log("Chat API Error:", error?.message || "Unknown error");
    
    const errorMessage = error?.message || "";
    if (errorMessage.includes("429") || errorMessage.includes("RESOURCE_EXHAUSTED") || errorMessage.includes("Quota exceeded")) {
        const match = errorMessage.match(/retryDelay":"?(\d+)s/);
        const waitTime = match ? match[1] : "60";
        return NextResponse.json({
            reply: `⚠️ **Diginoor AI Limit Reached** ⚠️\n\nYou have hit the free API limit for your Google account.\n\n⏳ **Waiting Period:** Please wait **${waitTime} seconds** before your next message if you were testing too quickly.\n\n🔄 **Credit Refill Time:** If you have exhausted your entire 1,500 daily request quota, your free credits will automatically refill at **midnight PST**.\n\n*(To remove these limits forever, attach a credit card in your Google AI Studio billing settings).*`
        });
    }

    return NextResponse.json({ 
      reply: `API Error: ${errorMessage || "Unknown error"}` 
    });
  }
}
