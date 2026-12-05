import "dotenv/config";

import { connectDB } from "../config/db.js";
import policyModel from "../models/policy.module.js";

import { privacyPolicies } from "../data/policies.data.js";

import { generateEmbedding } from "./embedding.service.js";


// convert all json policies to text to can divided it to chunks
export function extractText(section) {
  return section.content
    .map((item) => {
      switch (item.type) {
        case "paragraph":
        case "heading":
          return item.text;

        case "list":
          return item.items
            .map((text) => `- ${text}`)
            .join("\n");

        default:
          return "";
      }
    })
    .filter(Boolean)
    .join("\n\n");

   
}


// Split text without cutting words.
function chunkText(text, maxLength = 1800) {
  const paragraphs = text.split(/\n\n+/);

  const chunks = [];
  let current = "";
// add each 1800 words in chunks 
  for (const paragraph of paragraphs) {
    if (paragraph.length > maxLength) {
      if (current) {
        chunks.push(current);
        current = "";
      }

      const sentences = paragraph.split(/(?<=[.!?])\s+/);

      for (const sentence of sentences) {
        if (
          current.length + sentence.length > maxLength &&
          current
        ) {
          chunks.push(current);
          current = "";
        }

        current += `${sentence} `;
      }

      continue;
    }

    if (
      current.length + paragraph.length > maxLength &&
      current
    ) {
      chunks.push(current);
      current = "";
    }

    current += `${paragraph}\n\n`;
  }
// if remaind  data so added to chunks
  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

// save embedding chunks in database => and then if you used mongodb make atlas vercor 
// due to when search chunks similarity question user you not bring similarity of text but meaning so atlas is omportant
async function ingestPolicies() {
  await connectDB();

  let totalChunks = 0;

  for (const policy of privacyPolicies) {
    console.log(`Processing: ${policy.title}`);

    const text = extractText(policy);
    const chunks = chunkText(text);

    // Remove previous chunks for this policy.
    await policyModel.deleteMany({
      policyId: policy.id,
      policyType: "privacy",
    });

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await generateEmbedding(
        chunks[i],
        "RETRIEVAL_DOCUMENT"
      );

      await policyModel.create({
        policyId: policy.id,
        title: policy.title,
        policyType: "privacy",
        content: chunks[i],
        chunkIndex: i,
        embedding,
      });

      totalChunks++;

      console.log(`Saved chunk ${i + 1}/${chunks.length}`);
    }
  }

  console.log(`Ingestion completed: ${totalChunks} chunks`);

  process.exit(0);
}

ingestPolicies().catch((error) => {
  console.error("Ingestion failed:", error);
  process.exit(1);
});