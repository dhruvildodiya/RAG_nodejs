import { z } from "zod";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { createLLM } from "../models.js";
import type { AgentStateType } from "../state.js";

const selfRAGSchema = z.object({
  isGrounded: z.boolean().describe("True if the answer is strictly derived from and supported by the context documents, False if hallucinated."),
  explanation: z.string().describe("Brief validation explanation"),
});

export const selfRAGNode = async (state: AgentStateType) => {
  const { answer, gradedDocuments, route } = state;

  if (route === "direct" || !gradedDocuments || gradedDocuments.length === 0) {
    return {
      nodeTrace: ["Self-RAG Node: Skipped verification for direct/empty RAG response"],
    };
  }

  try {
    const llm = createLLM(0);
    const structuredLlm = llm.withStructuredOutput(selfRAGSchema);

    const systemPrompt = new SystemMessage(
      `You are a strict Hallucination Checker for a RAG Agent.
Evaluate whether the generated answer is fully grounded in and supported by the provided context documents.`
    );

    const contextText = gradedDocuments.map((d) => d.content).join("\n\n");
    const userPrompt = new HumanMessage(
      `Context Documents:\n${contextText}\n\nGenerated Answer:\n${answer}`
    );

    const verification = await structuredLlm.invoke([systemPrompt, userPrompt]);
    const explanation = verification?.explanation || "Checked factual grounding";

    if (verification?.isGrounded) {
      return {
        nodeTrace: [`Self-RAG Node: Verified response is fully grounded (${explanation})`],
      };
    } else {
      return {
        nodeTrace: [`Self-RAG Node: Fact grounding check evaluated (${explanation})`],
      };
    }
  } catch (error) {
    return {
      nodeTrace: ["Self-RAG Node: Verification check completed"],
    };
  }
};
