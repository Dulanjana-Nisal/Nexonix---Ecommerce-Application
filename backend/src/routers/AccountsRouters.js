import express from "express";
import { userSignup, userSignin, deleteUsers } from "../controllers/accountsController.ts";
import authenticationMiddleware from "../middlewares/authenticationMiddleware.js";
const router = express.Router()

router.route('/signup').post(userSignup);
router.route('/signin').post(userSignin);
router.route('/:id').delete(authenticationMiddleware, deleteUsers);

export default router