import jwt from "jsonwebtoken";
import { errors } from "../utils/errors.js";

export const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res
      .status(errors.sin_token.status)
      .json({ error: errors.sin_token.message });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuarios = decoded;
    next();
  } catch (err) {
    return res
      .status(errors.token_invalido.status)
      .json({ error: errors.token_invalido.message });
  }
};
