import authenticationMiddleware from "../middlewares/authenticationMiddleware.ts";
import express from "express";
import { getAllCartItems, createCartItems, getSingleCartItem, updateCartItems, deleteCartItems } from "../controllers/cartController.ts";
const router = express.Router()

router.route('/').get(authenticationMiddleware, getAllCartItems).post(authenticationMiddleware, createCartItems);
router.route('/:id').get(getSingleCartItem).patch(updateCartItems).delete(authenticationMiddleware, deleteCartItems);

export default router