import policyModel from "../models/policy.module.js";

import { generateEmbedding } from "./embedding.service.js";

import ai from "../config/ai.js";

const CHAT_MODEL = process.env.GEMINI_CHAT_MODEL;


export const retrievePolicies = async (question, policyType = "privacy") => {
  const queryEmbedding = await generateEmbedding(question, "RETRIEVAL_QUERY");
  // get similarity
  const results = await policyModel.aggregate([
    {
      $vectorSearch: {
        index: "wasla_policy_vector_index",

        path: "embedding",

        queryVector: queryEmbedding,

        numCandidates: 100,

        limit: 5,

        filter: {
          policyType,
        },
      },
    },

    {
      $project: {
        policyId: 1,
        title: 1,
        content: 1,

        score: {
          $meta: "vectorSearchScore",
        },
      },
    },
  ]);

  return results;
};

const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.1-flash-lite";
const MODELS = [CHAT_MODEL, FALLBACK_MODEL];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isRetryable = (err) => [429, 500, 503, 504].includes(err?.status);

// Tries each model in order, retrying transient errors with exponential backoff
const generateWithRetry = async (params, { retries = 2, baseDelay = 1000 } = {}) => {
  let lastError;

  for (const model of MODELS) {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await ai.models.generateContent({ ...params, model });
      } catch (err) {
        lastError = err;
        if (!isRetryable(err)) throw err;

        if (attempt < retries) {
          const delay = baseDelay * 2 ** attempt + Math.random() * 300;
          console.warn(`[${model}] ${err.status} - retry ${attempt + 1}/${retries} in ${Math.round(delay)}ms`);
          await sleep(delay);
        }
      }
    }
    console.warn(`[${model}] exhausted retries, trying next model...`);
  }

  throw lastError;
};

export const generateAnswer = async (question, history = [], SYSTEM_PROMPT) => {
  const documents = await retrievePolicies(question);

  if (!documents.length) {
    return {
      answer: "I couldn't find relevant information in Wasla's available policies.",
      sources: [],
    };
  }

  const MIN_SCORE = 0.70;
  const relevantDocuments = documents.filter((doc) => doc.score >= MIN_SCORE);

  if (!relevantDocuments.length) {
    return {
      answer: "I couldn't find sufficient information in Wasla's policies to answer this question accurately.",
      sources: [],
    };
  }

  const context = relevantDocuments
    .map((doc, index) => `
      Document ${index + 1}

      Policy ID: ${doc.policyId}
      Section: ${doc.title}

      Content:
      ${doc.content}
      `)
    .join("\n\n");

  const conversationHistory = history
    .slice(-6)
    .map((message) => `${message.role}: ${message.content}`)
    .join("\n");

  const prompt = `
    ${SYSTEM_PROMPT}

    CONVERSATION HISTORY:
    ${conversationHistory || "No previous conversation."}

    RETRIEVED POLICY DOCUMENTS:
    ${context}

    USER QUESTION:
    ${question}

    Answer based only on the retrieved policy documents.
  `;

  const response = await generateWithRetry({
    contents: prompt,
    config: { temperature: 0.2 },
  });

  const answer = response.text?.trim();

  return {
    answer: answer || "I couldn't generate an answer right now. Please try rephrasing your question.",
    sources: relevantDocuments.map((doc) => ({
      policyId: doc.policyId,
      title: doc.title,
      score: doc.score,
    })),
  };
};
