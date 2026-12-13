import "dotenv/config";
import dbConnection from "./db/server.js";
import errorHaddlerMiddleware from "./middlewares/errorHaddlerMiddleware.js";
import notFoundMiddleware from "./middlewares/notFoundMiddlewaare.js";
import cors from "cors";
import accounts from "./routers/AccountsRouters.js";
import products from "./routers/productsRouters.js";
import orders from "./routers/ordersRouters.js";
import cart from "./routers/cartRouters.js";
import review from "./routers/rewiewRouter.js";
import notifications from "./routers/notificationRouters.js";
import users from "./routers/usersRouter.js";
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
const PORT = process.env.PORT || 5000
const connection = async ()=>{
    try{
        await dbConnection(process.env.MONGO_URI)
        app.listen(PORT, ()=>{
            console.log(`Server running on port ${PORT}`)
        })
    }
    catch(err){
        console.log(err)
    }
}
connection();
