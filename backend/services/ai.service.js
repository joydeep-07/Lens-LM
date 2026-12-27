// services/ai.service.js
import Groq from "groq-sdk";
import axios from "axios";
import { DEFAULT_SYSTEM_PROMPT } from "../config/prompts.js";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const getGroqChatCompletion = async (
  messages,
  modelName = "llama-3.3-70b-versatile",
  systemPrompt = DEFAULT_SYSTEM_PROMPT,
  options = {},
) => {
  try {
    const formattedMessages = [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    const temperature =
      typeof options.temperature === "number" &&
      Number.isFinite(options.temperature)
        ? Math.min(1.2, Math.max(0, options.temperature))
        : 0.7;

    const maxTokens =
      typeof options.maxTokens === "number" &&
      Number.isFinite(options.maxTokens)
        ? Math.min(4096, Math.max(128, Math.round(options.maxTokens)))
        : 2048;

    const response = await groq.chat.completions.create({
      messages: formattedMessages,
      model: modelName,
      temperature,
      max_tokens: maxTokens,
    });

    return response.choices[0]?.message?.content || "No response generated.";
  } catch (error) {
    console.error("Groq API error:", error.message);
    throw new Error("Failed to communicate with AI service.");
  }
};

export const fetchFileContentFromUrl = async (url, ext) => {
  if (ext === ".pdf" || ext === ".docx" || ext === ".doc") {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    return Buffer.from(response.data);
  } else {
    const response = await axios.get(url, { responseType: "text" });
    return response.data;
  }
};
