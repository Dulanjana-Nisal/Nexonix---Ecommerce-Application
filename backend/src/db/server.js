import mongoose from "mongoose";

const dbConnection = async (url)=>{
    await mongoose.connect(url)
            .then(()=>{console.log('Database Connected!')})
            .catch((err)=>{console.log(err)})
}

export default dbConnection;