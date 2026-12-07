import { Annotation } from "@langchain/langgraph";

export interface DocumentChunk {
  content: string;
  source: string;
  score: number;
}

export const AgentStateAnnotation = Annotation.Root({
  question: Annotation<string>({
    value: (x, y) => y ?? x ?? "",
    default: () => "",
  }),
  userId: Annotation<string>({
    value: (x, y) => y ?? x ?? "",
    default: () => "",
  }),
  scope: Annotation<"individual" | "org">({
    value: (x, y) => y ?? x ?? "individual",
    default: () => "individual",
  }),
  organizationId: Annotation<string | null | undefined>({
    value: (x, y) => y ?? x,
    default: () => null,
  }),
  route: Annotation<"direct" | "rag">({
    value: (x, y) => y ?? x ?? "rag",
    default: () => "rag",
  }),
  documents: Annotation<DocumentChunk[]>({
    value: (x, y) => y ?? x ?? [],
    default: () => [],
  }),
  gradedDocuments: Annotation<DocumentChunk[]>({
    value: (x, y) => y ?? x ?? [],
    default: () => [],
  }),
  rewrittenQuestion: Annotation<string>({
    value: (x, y) => y ?? x ?? "",
    default: () => "",
  }),
  retryCount: Annotation<number>({
    value: (x, y) => y ?? x ?? 0,
    default: () => 0,
  }),
  answer: Annotation<string>({
    value: (x, y) => y ?? x ?? "",
    default: () => "",
  }),
  sources: Annotation<string[]>({
    value: (x, y) => y ?? x ?? [],
    default: () => [],
  }),
  nodeTrace: Annotation<string[]>({
    value: (x, y) => (x ?? []).concat(y ?? []),
    default: () => [],
  }),
});

export type AgentStateType = typeof AgentStateAnnotation.State;
