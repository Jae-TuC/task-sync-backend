import { UnauthorizedException } from "../util/appErrors";
import { Request, Response, NextFunction } from "express";

export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  const user = req.user;
  if (!user || !user._id) {
    throw new UnauthorizedException("User not authenticated");
  }
  next();
}
