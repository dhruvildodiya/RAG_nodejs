import { describe, it, expect, vi } from "vitest";
import { agentGraph } from "./graph.js";

// Mock retrieval service to avoid DB calls during unit test
vi.mock("../services/retrieval.service.js", () => ({
  retrieveRelatedChunks: vi.fn().mockResolvedValue([
    {
      content: "The company revenue for Q3 was $5 million.",
      source: "Q3_Report.pdf",
      score: 0.85,
    },
  ]),
}));

// Mock LLM models to avoid real API key network calls during test execution
vi.mock("./models.js", () => ({
  createLLM: () => ({
    withStructuredOutput: (schema: any) => ({
      invoke: async (messages: any[]) => {
        const text = messages[messages.length - 1]?.content || "";
        if (text.includes("hello") || text.includes("hi")) {
          return { destination: "direct", reasoning: "Greeting detected" };
        }
        return { destination: "rag", reasoning: "Knowledge question" };
      },
    }),
    invoke: async (messages: any[]) => {
      return { content: "Mocked AI response for testing." };
    },
  }),
}));

describe("LangGraph Agent Workflow Test", () => {
  it("should route direct greetings to generator node and skip retrieval", async () => {
    const state = await agentGraph.invoke({
      question: "hi, how are you?",
      userId: "test_user_1",
      scope: "individual",
    });

    expect(state.route).toBe("direct");
    expect(state.answer).toBeDefined();
    expect(state.documents).toHaveLength(0);
    expect(state.nodeTrace.some((t: string) => t.includes("Router Node"))).toBe(true);
  });

  it("should route document questions to RAG pipeline with retrieval and grading", async () => {
    const state = await agentGraph.invoke({
      question: "What was the Q3 revenue?",
      userId: "test_user_1",
      scope: "individual",
    });

    expect(state.route).toBe("rag");
    expect(state.documents).toHaveLength(1);
    expect(state.gradedDocuments).toHaveLength(1);
    expect(state.sources).toContain("Q3_Report.pdf");
    expect(state.nodeTrace.some((t: string) => t.includes("Retriever Node"))).toBe(true);
    expect(state.nodeTrace.some((t: string) => t.includes("Grader Node"))).toBe(true);
  });
});
