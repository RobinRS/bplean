import MiniSearch from "minisearch";
import { stream } from "@tanstack/ai-client";
import { EventType } from "@tanstack/ai";
import { allPages } from "./docs";

// ── Model ──────────────────────────────────────────────────────────────────────
// HuggingFace ONNX model ID — change to whatever quantised Gemma 4 2B variant
// is available at https://huggingface.co/onnx-community
const MODEL_ID = "onnx-community/gemma-4-E2B-it-ONNX";
const MAX_NEW_TOKENS = 512;
const CONTEXT_RESULTS = 3;

// Lazy-loaded pipeline singleton
type Pipeline = {
  tokenizer: any;
  (...args: any[]): Promise<any>;
};

let pipeCache: Pipeline | null = null;
let pipeLoading: Promise<Pipeline> | null = null;

async function loadPipeline(onProgress?: (pct: number) => void): Promise<Pipeline> {
  if (pipeCache) return pipeCache;
  if (pipeLoading) return pipeLoading;

  pipeLoading = (async () => {
    const { pipeline, env } = await import("@huggingface/transformers");
    env.allowLocalModels = false;

    const device = (typeof navigator !== "undefined" && (navigator as any).gpu)
      ? "webgpu"
      : "wasm";

    try {
      const pipe = await (pipeline as any)(
        "text-generation",
        MODEL_ID,
        {
          device,
          dtype: device === "webgpu" ? "q4f16" : "q4",
          progress_callback: (info: any) => {
            if (info.status === "progress" && onProgress) {
              onProgress(Math.round(info.progress ?? 0));
            }
          },
        }
      );
      pipeCache = pipe as Pipeline;
      return pipeCache;
    } catch {
      // WebGPU failed, fall back to WASM
      const pipe = await (pipeline as any)(
        "text-generation",
        MODEL_ID,
        { device: "wasm", dtype: "q4" }
      );
      pipeCache = pipe as Pipeline;
      return pipeCache;
    }
  })();

  return pipeLoading;
}

// ── MiniSearch index ───────────────────────────────────────────────────────────

interface IndexDoc {
  slug: string;
  title: string;
  content: string;
}

let searchIndex: MiniSearch<IndexDoc> | null = null;

function getSearchIndex(): MiniSearch<IndexDoc> {
  if (searchIndex) return searchIndex;
  const pages = allPages();
  const ms = new MiniSearch<IndexDoc>({
    idField: "slug",
    fields: ["title", "content"],
    storeFields: ["title", "content"],
    searchOptions: {
      boost: { title: 3 },
      fuzzy: 0.15,
      prefix: true,
    },
  });
  ms.addAll(pages);
  searchIndex = ms;
  return ms;
}

// ── Streaming generator ────────────────────────────────────────────────────────

async function* streamTokens(
  pipe: Pipeline,
  messages: { role: string; content: string }[]
): AsyncGenerator<string> {
  const { TextStreamer } = await import("@huggingface/transformers");

  let notify: (() => void) | null = null;
  const buf: string[] = [];
  let done = false;
  let err: Error | null = null;

  const streamer = new TextStreamer(pipe.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (text: string) => {
      buf.push(text);
      if (notify) { notify(); notify = null; }
    },
  });

  pipe(messages, {
    max_new_tokens: MAX_NEW_TOKENS,
    do_sample: false,
    streamer,
  }).then(() => {
    done = true;
    if (notify) { notify(); notify = null; }
  }).catch((e: unknown) => {
    err = e instanceof Error ? e : new Error(String(e));
    done = true;
    if (notify) { notify(); notify = null; }
  });

  while (true) {
    if (buf.length > 0) {
      yield buf.shift()!;
      continue;
    }
    if (done) break;
    await new Promise<void>(r => { notify = r; });
  }

  if (err) throw err;
}

// ── System prompt ──────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are ABAP Assistant, an AI embedded in bplean.
Answer ONLY based on the provided documentation context below.
If the context does not contain the answer, say you don't have information on that topic.
Be concise and precise. Use code examples from the context when helpful.
Do not make up information.`;

// ── Connection adapter ─────────────────────────────────────────────────────────

export function createChatConnection() {
  return stream(async function* (messages) {
    const threadId = "abap-chat";
    const runId = crypto.randomUUID();
    const msgId = crypto.randomUUID();

    yield { type: EventType.RUN_STARTED, threadId, runId };
    yield { type: EventType.TEXT_MESSAGE_START, messageId: msgId, role: "assistant" as const };

    // Extract last user message text
    const uiMessages = messages as Array<{ role: string; parts?: Array<{ type: string; content: string }> }>;
    const lastUser = [...uiMessages].reverse().find(m => m.role === "user");
    const query = (lastUser?.parts ?? [])
      .filter(p => p.type === "text")
      .map(p => p.content)
      .join(" ")
      .trim();

    if (!query) {
      yield { type: EventType.TEXT_MESSAGE_CONTENT, messageId: msgId, delta: "Please ask a question." };
      yield { type: EventType.TEXT_MESSAGE_END, messageId: msgId };
      yield { type: EventType.RUN_FINISHED, threadId, runId };
      return;
    }

    // Search
    const idx = getSearchIndex();
    const results = idx.search(query).slice(0, CONTEXT_RESULTS);

    if (results.length === 0) {
      yield {
        type: EventType.TEXT_MESSAGE_CONTENT,
        messageId: msgId,
        delta:
          "I can only answer questions about bplean content, and no relevant content was found for your question. " +
          "Try asking about ABAP programming, SAP modules (MM, SD, FI, CO, EWM), HANA, or the playground.",
      };
      yield { type: EventType.TEXT_MESSAGE_END, messageId: msgId };
      yield { type: EventType.RUN_FINISHED, threadId, runId };
      return;
    }

    // Build context from top results
    const context = results
      .map(r => `### ${r.title}\n${(r as any).content?.slice(0, 1500) ?? ""}`)
      .join("\n\n---\n\n");

    // Build conversation history (last 3 exchanges, exclude the pending user message)
    const history = uiMessages
      .slice(0, -1)
      .flatMap(m =>
        (m.parts ?? [])
          .filter(p => p.type === "text")
          .map(p => ({ role: m.role, content: p.content }))
      )
      .slice(-6);

    const llmMessages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history,
      {
        role: "user",
        content: `Documentation context:\n\n${context}\n\nQuestion: ${query}`,
      },
    ];

    try {
      const pipe = await loadPipeline();
      for await (const token of streamTokens(pipe, llmMessages)) {
        yield { type: EventType.TEXT_MESSAGE_CONTENT, messageId: msgId, delta: token };
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      yield {
        type: EventType.TEXT_MESSAGE_CONTENT,
        messageId: msgId,
        delta: `\n\n⚠️ Model error: ${msg}`,
      };
    }

    yield { type: EventType.TEXT_MESSAGE_END, messageId: msgId };
    yield { type: EventType.RUN_FINISHED, threadId, runId };
  });
}
