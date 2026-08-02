import { Request, Response, NextFunction } from "express";
import { verify } from "jsonwebtoken";
import { authConfig } from "@/config/auth";
import { AppError } from "@/utils/AppError";

interface TokenPayload {
  role: string;
  sub: string;
}

function ensureAuthenticate(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    throw new AppError("Token missing", 401);
  }

  const [, token] = authHeader.split(" ");

  try {
    const { role, sub } = verify(token, authConfig.jwt.secret) as TokenPayload;

    request.user = {
      id: sub,
      role,
    }

    return next();
  } catch (error) {
    throw new AppError("Invalid token", 401);
  }
}

export { ensureAuthenticate };
