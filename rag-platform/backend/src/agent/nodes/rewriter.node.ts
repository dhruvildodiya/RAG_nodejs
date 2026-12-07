import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { createLLM } from "../models.js";
import type { AgentStateType } from "../state.js";

export const rewriterNode = async (state: AgentStateType) => {
  const currentRetry = state.retryCount + 1;

  try {
    const llm = createLLM(0.3);

    const systemPrompt = new SystemMessage(
      `You are a search query optimizer for a RAG system.
The previous search returned zero or irrelevant documents.
Analyze the user's original question and produce an improved, clearer, keyword-rich version of the search query to maximize vector retrieval matching.
Output ONLY the rewritten search query with no quotes or preamble.`
    );

    const userPrompt = new HumanMessage(
      `Original Question: "${state.question}"`
    );

    const response = await llm.invoke([systemPrompt, userPrompt]);
    const rewritten = typeof response.content === "string" ? response.content.trim() : state.question;

    return {
      rewrittenQuestion: rewritten,
      retryCount: currentRetry,
      nodeTrace: [
        `Rewriter Node (Attempt ${currentRetry}): Rewrote query to "${rewritten}"`,
      ],
    };
  } catch (error) {
    console.error("Rewriter node error:", error);
    return {
      rewrittenQuestion: state.question,
      retryCount: currentRetry,
      nodeTrace: [`Rewriter Node (Attempt ${currentRetry}): Kept original query`],
    };
  }
};
