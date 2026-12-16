import { Request, Response } from "express";
import Products from "../models/productsModel.ts";
import asyncHaddler from "../utils/asyncHaddler.ts";
import { NotFoundErrorHaddler } from "../errors/index.ts";
import statusCodes from "http-status-codes";

type NoParams = Record<string, never>
type MongoPricesTypes = { $gte: number; $lte: number }
type MongoNameTypes = { $regex: string; $options: string; }
type productsQueryType = {
    search?: string;
    category?: string;
    availability?: boolean;
    productId?: string;
    sortBy?: string;
    brand?: string;
    select?: string;
    pr?: string;
    rr?: string;
    page?: string;
    limit?: string;
}
type ProductsBodyType = {
    name: string;
    image?: string;
    stock: number;
    price: number;
    ratings?: number;
    description: string;
    keywords: ['wireless', 'gaming', 'computer', 'desktop', 'laptop', 'hardware', 'mouse', 'keyboard', 'RGB', 'external', 'portable', 'speed', 'storage', 'streaming', 'USB'];
    category: 'computers' | 'laptops' | 'components' | 'gamings' | 'softwares';
    brand?: string;
    availability?: boolean;
}
type QueryObjectType = {
    name?: MongoNameTypes;
    brand?: string;
    category?: string;
    _id?: string;
    availability?: boolean;
    price?: MongoPricesTypes;
    ratings?: MongoPricesTypes;
}

// get all products
const getAllProducts = asyncHaddler(async (req: Request<NoParams, unknown, unknown, productsQueryType>, res: Response) => {

    const {
        search,
        category,
        availability,
        productId,
        sortBy,
        brand,
        select,
        pr,
        rr
    } = req.query;

    let queryObject: QueryObjectType = {};

    //products filter by search
    if (search) {
        queryObject.name = { $regex: search, $options: 'i' };
    }
    //product filter by brand
    if (brand) {
        queryObject.brand = brand;
    }
    //product filter by category
    if (category) {
        queryObject.category = category;

    }
    // product filter by product ID
    if (productId) {
        queryObject._id = productId;
    }
    //product filter by availability
    if (availability) {
        queryObject.availability = !availability ? false : true;
    }
    //products filters by rangers price
    if (pr) {
        const values = pr.split('-')
        const maxValue = Number(values[0])
        const minValue = Number(values[1])
        queryObject.price = { $gte: maxValue, $lte: minValue }
    }
    if (rr) {
        const values = rr.split('-')
        const maxValue = Number(values[0])
        const minValue = Number(values[1])
        queryObject.ratings = { $gte: maxValue, $lte: minValue }
    }

    //product paging
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 12;
    const skip = (page - 1) * limit

    const result = Products.find(queryObject);
    //product sortby price
    if (sortBy) {
        if (sortBy === 'low_to_high') {
            result.sort({ price: 1 })
        }
        if (sortBy === 'high_to_low') {
            result.sort({ price: -1 })
        }
    }
    //product selections
    if (select) {
        const selectValues = select.split(',').join(' ')
        result.select(selectValues)
    }

    //get products
    const allProducts = await result.skip(skip).limit(limit).sort({ createdAt: -1, updatedAt: 1 })

    //count all products
    const allProductCount = await Products.find(queryObject);
    res.status(statusCodes.OK).json({
        success: true,
        all_result: allProductCount.length,
        page_result: allProducts.length,
        data: allProducts,
        page: page,
    })
});

// add products
const addProducts = asyncHaddler(async (req: Request<NoParams, unknown, ProductsBodyType>, res: Response) => {
    const createProducts = await Products.create(req.body);
    return res.status(statusCodes.CREATED).json({ success: true, data: createProducts });
});

// get single products
const getSingleProduct = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    //get product by id
    const paremID = req.params.id;
    const singleProduct = await Products.findOne({ _id: paremID })
    if (!singleProduct) {
        throw new NotFoundErrorHaddler('Product not found!')
    }
    return res.status(statusCodes.OK).json({ success: true, data: singleProduct })
});

// products Recommendations
const recommendProducts = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    const paremID = req.params.id;
    const getProductDetails = await Products.findOne({ _id: paremID });
    const productCategory = getProductDetails.category;
    const productPrice = getProductDetails.price;

    let priceRange = 10;
    if (0 < productPrice && productPrice < 10) {
        priceRange = 1
    }
    if (10 < productPrice && productPrice < 100) {
        priceRange = 10
    }
    if (100 < productPrice && productPrice < 1000) {
        priceRange = 100
    }
    if (1000 < productPrice && productPrice < 10000) {
        priceRange = 1000
    }

    const productRecomendation = await Products.find({
        category: productCategory,
        price: {
            $gte: productPrice - priceRange,
            $lte: productPrice + priceRange
        }
    }).limit(10)

    return res.status(200).json({ success: true, all_result: productRecomendation.length, data: productRecomendation });
});

// update products
const updateProducts = asyncHaddler(async (req: Request<{ id: string }, unknown, ProductsBodyType>, res: Response) => {
    const paremID = req.params.id;
    if (req.body.stock === 0 || req.body.availability == false) {
        req.body.availability = false
    }
    else if (req.body.stock !== 0 || req.body.availability === true) {
        req.body.availability = true
    }
    const updateProduct = await Products.findOneAndUpdate({ _id: paremID }, req.body, { runValidators: true, returnDocument: 'after' })
    return res.status(statusCodes.OK).json({ success: true, data: updateProduct })
});

// delete products
const deleteProducts = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    const paremID = req.params.id;
    const deleteProduct = await Products.findOneAndDelete({ _id: paremID })
    if (!deleteProduct) {
        throw new NotFoundErrorHaddler('Product not found!');
    }
    return res.status(200).json({ success: true, message: `${deleteProduct.name} is deleted!` });
});

export {
    getAllProducts,
    addProducts,
    getSingleProduct,
    recommendProducts,
    updateProducts,
    deleteProducts
}