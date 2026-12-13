import express from "express";
import { getAllProducts, addProducts, getSingleProduct, recommendProducts, updateProducts, deleteProducts } from "../controllers/productsController.js";
import verifyAdminMiddleware from "../middlewares/verifyAdminMiddleware.js";
import authenticationMiddleware from "../middlewares/authenticationMiddleware.js";
const router = express.Router()

router.route('/').get(getAllProducts).post(addProducts);
router.route('/:id').get(getSingleProduct).patch(updateProducts).delete(authenticationMiddleware, verifyAdminMiddleware, deleteProducts);
router.route('/:id/recommendations').get(recommendProducts);

export default router