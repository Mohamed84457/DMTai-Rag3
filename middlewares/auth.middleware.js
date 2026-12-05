import jwt from "jsonwebtoken";
import { userModel } from "../models/User.model.js";

const auth = async (req, res, next) => {
  if (!req.body || !req.body.data) {
    return res.status(400).json({
      success: false,
      message: "body required",
    });
  }
  if (!req.body?.data?.id || !req.body?.data?.email) {
    return res.status(400).json({
      success: false,
      message: "userid & email required",
    });
  }

  try {
    const user = await userModel.findOne({ id: req?.body?.data?.id });
    if (!user) {
      try {
        const newUser = await userModel.createOne({
          id: req.body.data.id,
          email: req.body.data.email,
          fullName: req.body.data.fullName,
        });
        req.user = newUser;
        next();
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: "internal server error",
        });
      }
    }
    if (!user.isactive) {
      return res.status(401).json({
        success: false,
        message: "unauthorize",
      });
    }
    req.user = user;
    next();
  } catch (err) {
    console.log("auth middlewar:", err);
    return res.status(401).json({
      success: false,
      message: "not authorize   ",
    });
  }
};

export default auth;
