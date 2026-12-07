import { retrieveRelatedChunks } from "../../services/retrieval.service.js";
import type { AgentStateType } from "../state.js";

export const retrieverNode = async (state: AgentStateType) => {
  const searchQuery = state.rewrittenQuestion || state.question;
  
  console.log(`[RetrieverNode] Querying vector DB with: "${searchQuery}"`);
  
  const rawChunks = await retrieveRelatedChunks(
    searchQuery,
    state.userId,
    state.scope,
    state.organizationId
  );

  const chunks = rawChunks || [];

  return {
    documents: chunks,
    nodeTrace: [
      `Retriever Node: Found ${chunks.length} chunks for query "${searchQuery}"`,
    ],
  };
};
