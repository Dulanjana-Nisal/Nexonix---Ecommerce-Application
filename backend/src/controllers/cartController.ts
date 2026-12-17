import { Request, Response } from 'express';
import Cart from "../models/cartModel.ts";
import asyncHaddler from "../utils/asyncHaddler.ts";
import { NotFoundErrorHaddler, BadrequestErrorHaddler } from "../errors/index.ts";
import statusCodes from "http-status-codes";

type NoParams = Record<string, never>

//get all cart items
type QueryData = {
    availability: boolean | string | undefined;
    page: string | number | undefined;
    limit: string | number | undefined;
}
const getAllCartItems = asyncHaddler(async (req: Request<NoParams, unknown, unknown, QueryData>, res: Response) => {
    const { availability } = req.query;

    let queryObject: { userId: string; availability?: boolean } = { userId: req.user._id };

    //Cart items filter by product
    if (availability) {
        queryObject.availability = availability === 'false' ? false : true;
    }
    //Cart items paging
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit

    //get Cart items
    const allCartItems = await Cart.find(queryObject).skip(skip).limit(limit)

    //count all Cart items
    const allCartItemsCount = await Cart.find(queryObject);

    return res.status(statusCodes.OK).json({
        success: true,
        all_result: allCartItemsCount.length,
        page_result: allCartItems.length,
        data: allCartItems,
        page: page,
    })
})

//add Cart items
type CartItemsTypes = {
    productId: string;
    name: string;
    quantity?: number;
    availability: boolean;
    price: number;
    image?: string;
}
type CartBodyType = {
    userId: string;
    items: CartItemsTypes[];
    totle_items: number;
}

const createCartItems = asyncHaddler(async (req: Request<NoParams, unknown, CartBodyType>, res: Response) => {

    //check cart is already create
    req.body.userId = req.user._id;
    const existProductId = req.body.items.map((item) => item.productId);

    const itemCart = await Cart.findOne({ userId: req.user._id });

    //check product is already exist
    const checkProducts = await Cart.findOne({ userId: req.body.userId, "items.productId": existProductId });

    let createCart: any;
    if (itemCart) {
        if (checkProducts) {
            throw new BadrequestErrorHaddler('Product already in cart!')
        }
        createCart = await Cart.findOneAndUpdate(
            { userId: req.user._id },
            {
                $push: {
                    items: req.body.items
                },
            }
        )
    }
    else {
        createCart = await Cart.create(req.body)
    }
    return res.status(statusCodes.CREATED).json({ success: true, message: createCart, data: req.body.items })

})

//get single Cart items
const getSingleCartItem = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    //get order by id
    const paremID = req.params.id;
    const singleCartItem = await Cart.findOne({ _id: paremID })
    if (!singleCartItem) {
        throw new NotFoundErrorHaddler('Order not found!')
    }
    return res.status(statusCodes.OK).json({ success: true, data: singleCartItem })
})

//update Cart items
const updateCartItems = asyncHaddler(async (req: Request<{ id: string }, unknown, {}>, res: Response) => {
    const paremID = req.params.id;
    const updateCartItem = await Cart.findOneAndUpdate({ _id: paremID }, req.body, { runValidators: true, returnDocument: 'after' })
    res.status(statusCodes.OK).json({ success: true, data: updateCartItem })
})

//delete Cart items
const deleteCartItems = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    const paremID = req.params.id;
    const userID = req.user._id;

    const user = await Cart.findOne({ userId: userID })
    const findProduct = user.items.find(item => item.productId.toString() === paremID)
    const deleteCartItem = await Cart.updateOne(
        { userId: userID },
        {
            $pull: {
                items: { productId: paremID }
            }
        }
    )
    if (!deleteCartItem) {
        throw new BadrequestErrorHaddler('Delete Item Faild!');
    }
    if (!findProduct) {
        throw new NotFoundErrorHaddler('Product not found!');
    }
    return res.status(200).json({ success: true, message: "Item Deleted" });
})

export {
    getAllCartItems,
    createCartItems,
    getSingleCartItem,
    updateCartItems,
    deleteCartItems
} 