import chatModel from "../models/chat.module.js";
import conversationModel from "../models/conversation.module.js";
import userModel from "../models/user.module.js";
// get active chats
const getActiveChats = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        success: false,
        messgae: "id required",
      });
    }
    const user = await userModel.findOne({
      id,
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        messgae: "user not  found",
      });
    }

    const chats = await chatModel.find({
      userId: user._id,
      status: "active",
    });
    return res.status(200).json({
      success: true,
      message: "active chats fetched successfully",
      chats: chats ?? [],
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "internal server error ",
    });
  }
};
// get archived chats
const getArchivedChats = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        success: false,
        messgae: "id required",
      });
    }
    const user = await userModel.findOne({
      id,
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        messgae: "user not  found",
      });
    }

    const chats = await chatModel.find({
      userId: user._id,
      status: "archived",
    });
    return res.status(200).json({
      success: true,
      message: "archived chats fetched successfully",
      chats: chats ?? [],
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "internal server error ",
    });
  }
};

// archive or unarchive chat
const toggleChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!req.body) {
      return res.status(400).json({
        success: false,
        messgae: "body required",
      });
    }

    const { status } = req.body;
    if (!status || !["active", "archived"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "status required and must be active , archived",
      });
    }

    const chat = await chatModel.findById(chatId);
    if (!chat) {
      return res.status(400).json({
        success: false,
        message: "chat not found",
      });
    }

    chat.status = status;
    await chat.save();
    return res.status(200).json({
      success: true,
      message: "chat status changed successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};

// get  specific chat

const getChat = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        success: false,
        messgae: "body required",
      });
    }

    const { chatId } = req.params;

    const chat = await chatModel.findById(chatId);
    if (!chat) {
      return res.status(400).json({
        success: false,
        message: "chat not found",
      });
    }

    const chatConversations = await conversationModel.find({
      userId: chat.userId,
      chatId,
    });

    return res.status(200).json({
      success: true,
      message: "chat fetched successfully",
      conversations: chatConversations ?? [],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};
// delete chat
const deleteChat = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "body required",
      });
    }
    const { chatId } = req.params;

    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId required",
      });
    }

    const user = await userModel.findOne({
      id: userId,
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found",
      });
    }

    const chat = await chatModel.findOne({
      _id: chatId,
      userId: user._id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "chat not found",
      });
    }

    await chatModel.findByIdAndDelete(chatId);

    return res.status(204).json({});
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};

// change name of chat
const changeChatName = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "body required",
      });
    }
    const { chatId } = req.params;
    const { userId, title } = req.body;

    if (!userId || !title) {
      return res.status(400).json({
        success: false,
        message: "userId & title required",
      });
    }

    const user = await userModel.findOne({
      id: userId,
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found",
      });
    }

    const chat = await chatModel.findOne({
      _id: chatId,
      userId: user._id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "chat not found",
      });
    }

    chat.title = title;
    await chat.save();

    return res.status(200).json({
      success: true,
      message: "chat update success",
      chat: chat,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};
export {
  getActiveChats,
  getArchivedChats,
  getChat,
  toggleChat,
  deleteChat,
  changeChatName,
};
