import { Router } from "express";
import { verifyFirebaseToken } from "../middlewares/verifyFirebaseToken";
import {
  sendOtp,
  sendResetPasswordOtp,
  verifyOtp,
  verifyResetPasswordOtp,
} from "../controllers/authController";

const authRoutes = Router();

authRoutes.post("/send-otp", verifyFirebaseToken, sendOtp);
authRoutes.post("/verify-otp", verifyFirebaseToken, verifyOtp);
authRoutes.post("/send-reset-otp", sendResetPasswordOtp);
authRoutes.post("/verify-reset-otp", verifyResetPasswordOtp);

export default authRoutes;
