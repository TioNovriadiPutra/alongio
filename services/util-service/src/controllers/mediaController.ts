import crypto from "crypto";
import { Response } from "express";
import { env } from "../config/env";
import { AuthenticatedRequest } from "../middlewares/verifyFirebaseToken";

type DeleteImageBody = {
  publicId?: unknown;
};

type CloudinaryDestroyResponse = {
  result?: string;
  error?: { message?: string };
};

const SAFE_PUBLIC_ID_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9/_-]{0,254}$/;

const signCloudinaryDestroy = (publicId: string, timestamp: number): string => {
  // Cloudinary requires signed parameters sorted alphabetically before appending the API secret.
  const payload = `invalidate=true&public_id=${publicId}&timestamp=${timestamp}${env.cloudinary.apiSecret}`;
  return crypto.createHash("sha1").update(payload).digest("hex");
};

export async function deleteCloudinaryImage(
  req: AuthenticatedRequest,
  res: Response,
) {
  const body = (req.body ?? {}) as DeleteImageBody;
  const publicId =
    typeof body.publicId === "string" ? body.publicId.trim() : "";

  if (
    !publicId ||
    publicId.includes("..") ||
    !SAFE_PUBLIC_ID_REGEX.test(publicId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid publicId is required.",
      data: {},
    });
  }

  if (
    env.cloudinary.allowedPrefix &&
    !publicId.startsWith(env.cloudinary.allowedPrefix)
  ) {
    return res.status(403).json({
      success: false,
      message: "Not allowed to delete this asset.",
      data: {},
    });
  }

  try {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryDestroy(publicId, timestamp);

    const formBody = new URLSearchParams({
      public_id: publicId,
      timestamp: String(timestamp),
      invalidate: "true",
      api_key: env.cloudinary.apiKey,
      signature,
    });

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${env.cloudinary.cloudName}/image/destroy`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formBody.toString(),
        signal: AbortSignal.timeout(12_000),
      },
    );

    const json = (await response.json()) as CloudinaryDestroyResponse;

    if (
      !response.ok ||
      (json.result !== "ok" && json.result !== "not found")
    ) {
      return res.status(502).json({
        success: false,
        message: "Failed to delete media asset.",
        data: {},
      });
    }

    return res.status(200).json({
      success: true,
      message:
        json.result === "not found"
          ? "Media asset already removed."
          : "Media asset deleted.",
      data: {
        publicId,
        result: json.result,
      },
    });
  } catch {
    return res.status(502).json({
      success: false,
      message: "Failed to delete media asset.",
      data: {},
    });
  }
}
