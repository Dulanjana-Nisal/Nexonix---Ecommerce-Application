import express from "express";
import { getAllReviews, postReviews, deleteReview } from "../controllers/rewiewController.ts";
import authenticationMiddleware from "../middlewares/authenticationMiddleware.ts";
const router = express.Router();

router.route('/').get(getAllReviews).post(authenticationMiddleware, postReviews);
router.route('/:id').delete(deleteReview);

export default router;