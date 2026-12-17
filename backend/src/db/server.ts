import mongoose from "mongoose";

const dbConnection = async (url: string | undefined)=>{
    await mongoose.connect(url)
            .then(()=>{console.log('Database Connected!')})
            .catch((err)=>{console.log(err)})
}

export default dbConnection;