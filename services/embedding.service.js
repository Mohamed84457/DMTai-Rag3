import ai from "../config/ai.js";

const MODEL = process.env.GEMINI_EMBEDDING_MODEL;

// convert text to embedding "numbers" [...],that array explain meaning text
// there two type of embedding
//RETRIEVAL_DOCUMENT => if you convert data to embedding to sort it
//RETRIEVAL_QUERY=> that chat question of user  embedding it to get similarity stored embedding
// that where saved in database in "RETRIEVAL_DOCUMENT" process
// each model has embedding model that use specific method of embedding (each embidding model has it's tokinizer that splite words depend on it)
// so the embedding model used when make rag ("save policies as chunks") must be used when embedding question user
export const generateEmbedding = async (
  text,
  taskType = "RETRIEVAL_DOCUMENT",
) => {
  const response = await ai.models.embedContent({
    model: MODEL,

    contents: text,

    config: {
      taskType,
      outputDimensionality: Number(process.env.EMBEDDING_DIMENSIONS || 768),
    },
  });

  return response.embeddings[0].values;
};
