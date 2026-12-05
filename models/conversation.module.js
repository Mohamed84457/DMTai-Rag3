import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    role: {
      type: String,
      enum: ["user", "assistant"],
      default: "user",
    },
    content: { type: String },
    status: {
      type: String,
      enum: ["completed", "pending", "failed"],
    },
    attatchment: {
      type: String,
    },
    sources: [
      {
        policyId: String,
        title: String,
        score: Number,
      },
    ],
  },
  {
    timestamps: true,
  },
);

const conversationModel = mongoose.model("Conversation", conversationSchema);

export default conversationModel;
