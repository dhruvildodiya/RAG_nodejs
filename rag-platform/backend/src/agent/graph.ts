import { StateGraph, START, END } from "@langchain/langgraph";
import { AgentStateAnnotation } from "./state.js";
import { routerNode } from "./nodes/router.node.js";
import { retrieverNode } from "./nodes/retriever.node.js";
import { graderNode } from "./nodes/grader.node.js";
import { rewriterNode } from "./nodes/rewriter.node.js";
import { generatorNode } from "./nodes/generator.node.js";
import { selfRAGNode } from "./nodes/selfRAG.node.js";

const workflow = new StateGraph(AgentStateAnnotation)
  .addNode("router", routerNode)
  .addNode("retriever", retrieverNode)
  .addNode("grader", graderNode)
  .addNode("rewriter", rewriterNode)
  .addNode("generator", generatorNode)
  .addNode("selfRAG", selfRAGNode)

  .addEdge(START, "router")

  .addConditionalEdges("router", (state) => {
    return state.route === "direct" ? "generator" : "retriever";
  })

  .addEdge("retriever", "grader")

  .addConditionalEdges("grader", (state) => {
    if (state.gradedDocuments && state.gradedDocuments.length > 0) {
      return "generator";
    }
    if (state.retryCount < 2) {
      return "rewriter";
    }
    return "generator";
  })

  .addEdge("rewriter", "retriever")

  .addConditionalEdges("generator", (state) => {
    return state.route === "direct" ? END : "selfRAG";
  })

  .addEdge("selfRAG", END);

export const agentGraph = workflow.compile();
