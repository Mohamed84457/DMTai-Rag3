import chatModel from "../models/chat.module.js";
import conversationModel from "../models/conversation.module.js";
import userModel from "../models/user.module.js";

const addConversation = async (req, res) => {
  try {
    const { chatId, userId, message, role } = req.body;
    if (!userId || !role || !message) {
      return res.status(400).json({
        success: false,
        message: "message | userId | role required",
      });
    }

    if (!["user", "assistant"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "role must be user or assistant ",
      });
    }
    const user = await userModel.findOne({
      id: userId,
      isActive: true,
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "user not found",
      });
    }

    if (!chatId) {
      // generate new chat
      const chat = await chatModel.create({
        userId: user._id,
      });

      const conversation = await conversationModel.create({
        userId: user._id,
        chatId: chat._id,
        content: message,
        role,
      });
      return res.status(200).json({
        success: true,
        message: "message saved success in chat",
      });
    } else {
      chat = await chatModel.findById(chatId);
      if (!chat) {
        return res.status(400).json({
          success: false,
          message: "chat not found",
        });
      }

      const conversation = await conversationModel.create({
        userId: user._id,
        chatId: chat._id,
        content: message,
        role,
      });

      return res.status(200).json({
        success: true,
        message: "message saved success in chat",
      });
    }
  } catch (error) {}
};

export { addConversation };
