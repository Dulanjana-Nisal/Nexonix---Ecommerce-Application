import express from "express";
import { getAllReviews, postReviews, deleteReview } from "../controllers/rewiewController.js";
import authenticationMiddleware from "../middlewares/authenticationMiddleware.js";
const router = express.Router();

router.route('/').get(getAllReviews).post(authenticationMiddleware, postReviews);
router.route('/:id').delete(deleteReview);

export default router;