import { Request, Response } from 'express';
import Orders from "../models/ordersModel.js";
import asyncHaddler from "../utils/asyncHaddler.js";
import NotFoundErrorHaddler from "../errors/NotFoundErrorHaddler.js";
import statusCodes from "http-status-codes";
import UnauthorizedErrorHaddler from "../errors/UnauthorizedErrorHaddler.js";

type NoParams = Record<string, never>
type MongoTypes = {
    $regex: string;
    $options: string;
}
type QueryObjectType = {
    userId?: string;
    name?: MongoTypes;
    productName?: MongoTypes;
    productId?: string;
}
type OrdersQuery = {
    searchByUser?: string;
    searchByProduct?: string;
    user?: string;
    product?: string;
    page?: string | number;
    limit?: string | number;
}

//get orders
const getOrders = asyncHaddler(async (req: Request<NoParams, unknown, unknown, OrdersQuery>, res: Response) => {
    const { searchByUser, searchByProduct, user, product } = req.query;
    let queryObject: QueryObjectType = { userId: req.user._id };

    //orders filter by users
    if (req.user.role === 'admin' && user) {
        queryObject.userId = user;
    }
    //orders filter seach by user
    if (searchByUser) {
        queryObject.name = { $regex: searchByUser, $options: 'i' };
    }
    //orders filter search by product
    if (searchByProduct) {
        queryObject.productName = { $regex: searchByProduct, $options: 'i' };
    }
    //oders filter by product
    if (product) {
        queryObject.productId = product;
    }

    //count all orders
    const allOrdersCount = await Orders.find(queryObject);

    //orders paging
    const page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;
    if (limit === -1) {
        limit = Number(allOrdersCount.length)
    }
    const skip = (page - 1) * limit

    //get orders
    const allOrders = await Orders.find(queryObject).skip(skip).limit(limit).sort({ createdAt: -1 })

    return res.status(statusCodes.OK).json({
        success: true,
        all_result: allOrdersCount.length,
        page_result: allOrders.length,
        data: allOrders,
        page: page,
    })
})

// get all orders
type GetOrdersQueryType = Omit<OrdersQuery, "user" | "searchByUser"> & {
    searchByUSerId?: string;
    orderId?: string;
    status?: string;
}

type GetQueryObjectType = Omit<QueryObjectType, "name"> & {
    _id?: string;
    status?: string;
}
const getAllOrders = asyncHaddler(async (req: Request<NoParams, unknown, unknown, GetOrdersQueryType>, res: Response) => {
    const { searchByProduct, searchByUSerId, orderId, product, status } = req.query;
    let queryObject: GetQueryObjectType = {};

    //orders filter by users
    if (req.user.role === 'admin') {

        //orders filter search by product
        if (searchByProduct) {
            queryObject.productName = { $regex: searchByProduct, $options: 'i' };
        }
        //filter by order id
        if (orderId) {
            queryObject._id = orderId;
        }
        //orders filter search by user id
        if (searchByUSerId) {
            queryObject.userId = searchByUSerId;
        }
        //oders filter by product
        if (product) {
            queryObject.productId = product;
        }
        if (status) {
            queryObject.status = status;
        }

        //orders paging
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit

        const allResult = await Orders.find({});

        //get orders
        const allOrders = await Orders.find(queryObject).skip(skip).limit(limit).sort({ createdAt: -1 })

        //count all orders
        const allOrdersCount = await Orders.find(queryObject);

        if (limit === 1) {
            return res.status(statusCodes.OK).json({
                success: true,
                all_orders_result: allResult.length,
                all_result: allOrdersCount.length,
                data: allResult,
            })
        }

        return res.status(statusCodes.OK).json({
            success: true,
            all_result: allOrdersCount.length,
            page_result: allOrders.length,
            data: allOrders,
            page: page,
        })
    }
    if (req.user.role === 'user') {
        throw new UnauthorizedErrorHaddler('Not authorized!')
    }
})


//create orders
type OrderRequestBody = {
    userId: string;
    name: string;
    address: string;
    city: string;
    zipCode: string;
    phoneNumber: string;
    email: string;
    method: "cash-on-delivery" | "card-payment";
    productId: string;
    productName: string;
    price: number;
    status: 'Delivered' | 'Processing' | 'Shipped' | 'Cancelled';
    quantity: number;
    tax: number;
    totle_price: number;
}
const createOrders = asyncHaddler(async (req: Request<NoParams, undefined, OrderRequestBody>, res: Response) => {
    const createOrder = await Orders.create(req.body);
    return res.status(statusCodes.CREATED).json({ success: true, data: createOrder });
})

//get single orders
const getSingleOrders = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    //get order by id
    const paremID = req.params.id;
    const singleOrder = await Orders.findOne({ _id: paremID })
    if (!singleOrder) {
        throw new NotFoundErrorHaddler('Order not found!')
    }
    return res.status(statusCodes.OK).json({ success: true, data: singleOrder })
})

//update orders
const updateOrders = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    const paremID = req.params.id;
    const updateOrder = await Orders.findOneAndUpdate({ _id: paremID }, req.body, { runValidators: true, returnDocument: 'after' });
    res.status(statusCodes.OK).json({ success: true, data: updateOrder });
})

//delete orders
const deleteOrders = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    const paremID = req.params.id;
    const deleteOrder = await Orders.findOneAndDelete({ _id: paremID });
    if (!deleteOrder) {
        throw new NotFoundErrorHaddler('Product not found!');
    }
    return res.status(200).json({ success: true, message: `${deleteOrder._id} is deleted!` });
})

export {
    getOrders,
    getAllOrders,
    createOrders,
    getSingleOrders,
    updateOrders,
    deleteOrders
}