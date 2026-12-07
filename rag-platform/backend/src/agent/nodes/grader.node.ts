import { simpleRerank } from "../../utils/rerank.util.js";
import type { AgentStateType } from "../state.js";

export const graderNode = async (state: AgentStateType) => {
  const { documents, question } = state;

  if (!documents || documents.length === 0) {
    return {
      gradedDocuments: [],
      nodeTrace: ["Grader Node: 0 documents retrieved"],
    };
  }

  // 1. Apply reranking algorithm
  const reranked = simpleRerank(question, documents);

  // 2. Filter relevant chunks with score threshold >= 0.15
  const relevantChunks = reranked.filter((c) => c.score >= 0.15);

  // Top 5 chunks maximum
  const finalChunks = relevantChunks.length > 0
    ? relevantChunks.slice(0, 5)
    : reranked.slice(0, 3);

  return {
    gradedDocuments: finalChunks,
    nodeTrace: [
      `Grader Node: Evaluated ${documents.length} docs -> Kept ${finalChunks.length} relevant chunks`,
    ],
  };
};
