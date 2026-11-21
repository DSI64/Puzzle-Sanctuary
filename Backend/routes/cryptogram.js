import express from "express";
import { getRandomCryptogram } from "../services/cryptogramService.js";

const router = express.Router();

// GET /api/cryptogram/random
router.get("/random", async (req, res) => {
  try {
    const puzzle = await getRandomCryptogram();

    res.status(200).json({
      success: true,
      puzzle,
    });
  } catch (error) {
    console.error("Error fetching cryptogram:", error);

    res.status(502).json({
      success: false,
      message: "Unable to retrieve a cryptogram right now. Please try again.",
    });
  }
});

export default router;
