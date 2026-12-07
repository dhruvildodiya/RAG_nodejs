import { ChatOpenAI } from "@langchain/openai";
import { env } from "../config/env.js";

export const createLLM = (temperature = 0) => {
  const apiKey = env.OPENROUTER_API_KEY;

  return new ChatOpenAI({
    modelName: "google/gemma-4-26b-a4b-it:free",
    temperature,
    apiKey: apiKey,
    openAIApiKey: apiKey,
    configuration: {
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: apiKey,
      defaultHeaders: {
        "HTTP-Referer": "https://rag-nodejs.onrender.com",
        "X-Title": "RAG Backend",
      },
    },
  });
};
