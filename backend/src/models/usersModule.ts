import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// user schema
export interface IUser {
    name: string;
    email: string;
    password: string;
    role: 'user' | 'admin';
    createdAt?: Date;

    createJWT(): string;
    decodePassword(userPassword: string): Promise<boolean>;
}
const UserSchema = new mongoose.Schema<IUser>({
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
UserSchema.methods.createJWT = function (this: IUser & mongoose.Document) {
    const jwt_secret = process.env.JWT_SECRET;

    if(!jwt_secret){
        throw new Error("JWT secret missing!")
    }
    return jwt.sign(
        { 
            _id: this._id, 
            name: this.name, 
            email: this.email, 
            role: this.role, 
            joined: this.createdAt 
        }, 
            jwt_secret,
        {
            expiresIn: process.env.JWT_EXPIRES_IN 
        })
}

//password decode
UserSchema.methods.decodePassword = async function (userPassword: string) {
    return await bcrypt.compare(userPassword, this.password)
}

export default mongoose.model<IUser>('users', UserSchema);