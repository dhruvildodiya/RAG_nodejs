import { z } from "zod";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { createLLM } from "../models.js";
import type { AgentStateType } from "../state.js";

const routerSchema = z.object({
  destination: z.enum(["direct", "rag"]).describe(
    "Choose 'direct' for general greetings, pleasantries, chitchat, or general conversational statements. Choose 'rag' for any question requiring knowledge base information, document search, summaries, analysis, or specific domain facts."
  ),
  reasoning: z.string().describe("Short explanation for routing decision"),
});

export const routerNode = async (state: AgentStateType) => {
  try {
    const llm = createLLM(0);
    const structuredLlm = llm.withStructuredOutput(routerSchema);

    const systemPrompt = new SystemMessage(
      `You are an expert query router for an Enterprise RAG Platform.
Classify the user's prompt into either:
- 'direct': For greetings (e.g. hi, hello, how are you), casual chitchat, or self-introductions.
- 'rag': For questions asking about documents, files, data, summaries, technical details, policies, or domain specific information.`
    );

    const userPrompt = new HumanMessage(state.question);
    const result = await structuredLlm.invoke([systemPrompt, userPrompt]);

    return {
      route: result.destination,
      nodeTrace: [`Router Node: Selected '${result.destination}' route (${result.reasoning})`],
    };
  } catch (error) {
    console.warn("Router node fallback to RAG route:", error);
    return {
      route: "rag" as const,
      nodeTrace: ["Router Node: Defaulted to 'rag' route"],
    };
  }
};
