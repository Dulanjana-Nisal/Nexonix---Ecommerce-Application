import express from "express";
import { getAllProducts, addProducts, getSingleProduct, recommendProducts, updateProducts, deleteProducts } from "../controllers/productsController.ts";
import verifyAdminMiddleware from "../middlewares/verifyAdminMiddleware.ts";
import authenticationMiddleware from "../middlewares/authenticationMiddleware.ts";
const router = express.Router()

router.route('/').get(getAllProducts).post(addProducts);
router.route('/:id').get(getSingleProduct).patch(updateProducts).delete(authenticationMiddleware, verifyAdminMiddleware, deleteProducts);
router.route('/:id/recommendations').get(recommendProducts);

export default router