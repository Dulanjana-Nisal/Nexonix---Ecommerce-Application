import express from "express";
import { getAllUsers, deleteUsers, updateUsers } from "../controllers/userController.ts";
import authenticationMiddleware from "../middlewares/authenticationMiddleware.ts";

const router = express.Router();

router.route('/').get(getAllUsers)
router.route('/:id').patch(authenticationMiddleware, updateUsers).delete(authenticationMiddleware, deleteUsers)

export default router