import "dotenv/config";
import dbConnection from "./db/server.ts";
import errorHaddlerMiddleware from "./middlewares/errorHaddlerMiddleware.ts";
import notFoundMiddleware from "./middlewares/notFoundMiddlewaare.ts";
import cors from "cors";
import accounts from "./routers/AccountsRouters.ts";
import products from "./routers/productsRouters.ts";
import orders from "./routers/ordersRouters.ts";
import cart from "./routers/cartRouters.ts";
import review from "./routers/rewiewRouter.ts";
import notifications from "./routers/notificationRouters.ts";
import users from "./routers/usersRouter.ts";
import express from "express";
const app = express();  

//middleware
app.use(express.json());
app.use(cors()) 

//routers
app.use('/api/v1/account', accounts);
app.use('/api/v1/products', products);
app.use('/api/v1/orders', orders);
app.use('/api/v1/cart', cart);
app.use('/api/v1/notifications', notifications);
app.use('/api/v1/reviews', review); 
app.use('/api/v1/users', users);

//error haddlers
app.use(errorHaddlerMiddleware)
app.use(notFoundMiddleware)

//database connection
const PORT: string | number = process.env.PORT || 5000
const connection = async (): Promise<void> =>{
    try{
        await dbConnection(process.env.MONGO_URI)
        app.listen(PORT, ()=>{
            console.log(`Server running on port ${PORT}`)
        })
    }
    catch(err: unknown){
        console.log(err)
    }
}
connection();
