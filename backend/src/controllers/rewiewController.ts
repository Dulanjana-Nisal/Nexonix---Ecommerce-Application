import { Request, Response } from "express";
import NotFoundErrorHaddler from "../errors/NotFoundErrorHaddler.js";
import Reviews from "../models/reviewsModel.js";
import asyncHaddler from "../utils/asyncHaddler.js";
import statusCodes from "http-status-codes";

type NoParams = Record<string, never>

// get all reviews
type ReviewQueryType = {
    userId?: string;
    productId?: string;
    page?: string | number;
    limit?: string | number;
}

type QuerySelectorType = {
    productId?: string;
    userId?: string;
}
const getAllReviews = asyncHaddler(async (req: Request<NoParams, unknown, unknown, ReviewQueryType>, res: Response) => {
    //get query data
    const { productId, userId } = req.query

    //query selectore
    let querySelectore: QuerySelectorType = {}

    // find reviews with product id
    if (productId) {
        querySelectore.productId = productId
    }

    //find reviews with userId
    if (userId) {
        querySelectore.userId = userId
    }

    //product paging
    const page = Number(req.query.page) || 1;
    const limit = (req.query.limit) || 5;
    const skip = (page - 1) * Number(limit);

    if (limit == 'all') {
        const newAllReviews = await Reviews.find(querySelectore).sort({ createdAt: -1 })

        return res.status(statusCodes.OK).json({
            success: true,
            all_result: newAllReviews.length,
            data: newAllReviews,
        })
    }

    //fetch reviews in db
    const allReviews = await Reviews.find(querySelectore).skip(skip).limit(Number(limit)).sort({ createdAt: -1 })
    const allreviewsCount = await Reviews.find(querySelectore)


    return res.status(statusCodes.OK).json({
        success: true,
        limit: limit,
        all_result: allreviewsCount.length,
        data: allReviews,
        page: page,
    })
})

//post reviews
type ReviewsBodyTypes = {
    productId: string;
    userId: string;
    userName: string;
    message: string;
    ratings: number;
}
const postReviews = asyncHaddler(async (req: Request<{ id: string }, unknown, ReviewsBodyTypes>, res: Response) => {
    req.body.userId = req.user._id
    req.body.userName = req.user.name
    const postReview = await Reviews.create(req.body)
    return res.status(statusCodes.CREATED).json({ success: true, message: 'Review Created!', data: postReview })
})

// delete review
const deleteReview = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    const reviewId = req.params.id
    const deleteOne = await Reviews.findOneAndDelete({ _id: reviewId })

    if (!deleteOne) {
        throw new NotFoundErrorHaddler('Product not found!');
    }
    return res.status(statusCodes.OK).json({ success: true, message: 'Review Deleted!', data: deleteOne })
})

export {
    getAllReviews,
    postReviews,
    deleteReview
};