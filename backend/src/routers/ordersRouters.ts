import express from "express";
import { getOrders, getAllOrders, createOrders, getSingleOrders, updateOrders, deleteOrders } from "../controllers/ordersController.ts";
import authenticationMiddleware from "../middlewares/authenticationMiddleware.ts";
const router = express.Router()

router.route('/').get(authenticationMiddleware, getOrders).post(authenticationMiddleware,createOrders);
router.route('/all').get(authenticationMiddleware, getAllOrders);
router.route('/:id').get(getSingleOrders).patch(updateOrders).delete(authenticationMiddleware,deleteOrders);

export default router