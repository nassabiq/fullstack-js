import { Router } from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../../infrastructure/auth/better-auth-config";

const router = Router();

// Use better-auth's built-in router handler
router.all("/", toNodeHandler(auth));

export default router;
