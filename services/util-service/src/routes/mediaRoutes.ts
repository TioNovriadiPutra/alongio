import { Router } from "express";
import { deleteCloudinaryImage } from "../controllers/mediaController";
import { verifyFirebaseToken } from "../middlewares/verifyFirebaseToken";

const router = Router();

router.post("/delete", verifyFirebaseToken, deleteCloudinaryImage);

export default router;
