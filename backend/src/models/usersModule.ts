import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// user schema
const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        minLength: [3, 'User name must be more than 3 letters!'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        lowercase: true,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please use a valid email address!'],
        unique: [true, 'Email already exist!'],
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minLength: [6, 'Password must be more than 6 characters'],
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
}, {timestamps: true})

//hashing password
UserSchema.pre('save', async function () {
    const salt = await bcrypt.genSalt(10)
    const hashpassword = await bcrypt.hash(this.password, salt)
    this.password = hashpassword;
})

//create jwt token
type UserData = {
    _id: string;
    name: string;
    email: string;
    role: string;
    joined: Date;
}
UserSchema.methods.createJWT = function (userData: UserData) {
    return jwt.sign(
        { 
            _id: userData._id, 
            name: userData.name, 
            email: userData.email, 
            role: userData.role, 
            joined: this.createdAt 
        }, 
        process.env.JWT_SECRET, 
        {
            expiresIn: process.env.JWT_EXPIRES_IN 
        })
}

//password decode
UserSchema.methods.decodePassword = async function (userPassword: string) {
    return await bcrypt.compare(userPassword, this.password)
}

export default mongoose.model('users', UserSchema);