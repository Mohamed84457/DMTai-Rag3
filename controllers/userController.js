import userModel from "../models/user.module.js";

const makeUser = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "body required",
      });
    }
    const { id, email, fullName } = req.body;

    if (!id || !email) {
      return res.status(400).json({
        success: false,
        message: "id and email required",
      });
    }

    const user = await userModel.findOne({
      id,
      email,
    });
    if (user) {
      return res.status(200).json({
        success: true,
        message: "user created",
      });
    }

    await userModel.create({
      id: id,
      email,
      fullName: fullName,
    });
    return res.status(200).json({
      success: true,
      message: "user created",
    });
  } catch (err) {
    console.log(err);
    return res.status(200).json({
      success: false,
      message: "internal server error",
    });
  }
};

export { makeUser };
