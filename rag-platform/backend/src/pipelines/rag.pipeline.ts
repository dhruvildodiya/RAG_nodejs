import { agentGraph } from "../agent/graph.js";

const askQuestion = async (
  question: string,
  userId: string,
  scope: "individual" | "org" = "individual",
  organizationId?: string | null
) => {
  try {
    console.log(`[RAG Agent Pipeline] Processing question for user "${userId}": "${question}"`);

    // Execute LangGraph Agent state machine
    const finalState = await agentGraph.invoke({
      question,
      userId,
      scope,
      organizationId,
      retryCount: 0,
      nodeTrace: [],
    });

    console.log(`[RAG Agent Pipeline] Execution complete. Traces:`, finalState.nodeTrace);

    return {
      answer: finalState.answer || "No response generated.",
      sources: finalState.sources || [],
      nodeTrace: finalState.nodeTrace || [],
    };
  } catch (error: any) {
    console.error("[RAG Agent Pipeline] Error during graph execution:", error);
    throw new Error(`Agent failure: ${error.message}`);
  }
};

export default askQuestion;