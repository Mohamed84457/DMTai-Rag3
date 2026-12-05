import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // user: {
    //   type: String,
    //   required: true,
      
    // },

    title: {
      type: String,
      trim: true,
      default: "New Chat",
    },

    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
    },

    lastMessageAt: {
      type: Date,
      default: null,
    },

    lastMessagePreview: {
      type: String,
      default: null,
      maxlength: 200,
    },

    messageCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        locale: {
          type: String,
          enum: ["ar" | "en"],
          default: "en",
        },
        assistantType: {
          type: String,
          required: false,
        },
      },
    },
  },
  {
    timestamps: true,
  },
);

// Useful for retrieving a user's chats sorted by latest activity
chatSchema.index({ userId: 1, lastMessageAt: -1 });

const chatModel = mongoose.models.Chat || mongoose.model("Chat", chatSchema);

export default chatModel;
