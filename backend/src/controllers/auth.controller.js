//export {register}
import { ApiError } from "../utils/ApiError.js";
import {ApiResponse} from "../utils/ApiResponce.js";
import validator from 'validator';
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import User from "../models/user.model.js";



const register = async (req, res) => {
    //logic
    try {
        const { userName, email, password } = req.body;

        if (!userName || !email || !password) {
            throw new ApiError(400, 'All fields are required')

        }

        const isExistUser = await User.findOne({ $or: [{ userName: userName.trim() }, { email: email.trim() }] });

        if (isExistUser) {
            throw new ApiError(400, "User already exists");
        }

        if (!validator.isEmail(email)) {
            throw new ApiError(400, "Emali invalid")
        }

        if (password.length < 6) {
            throw new ApiError(400, "password must be greater than 6")
        }

        const hashedPassword = bcrypt.hashSync(password, 10);

        const userImagepath = req.file?.path;
        console.log(userImagepath);
        

        if (!userImagepath) {
            throw new ApiError(400, "UserImage file not found");
        }

        const userImage = await uploadOnCloudinary(userImagepath);

        if (!userImage) {
            throw new ApiError(400, "user image not found on cloudinary")
        }

        const user = await User.create({
            userName: userName.trim(),
            email: email.trim(),
            userImage: userImage.url,
            password: hashedPassword,
        });

        const createdUser = await User.findById(user._id).select(" -password ");

        if (!createdUser) {
            throw new ApiError(400, "user not created properly");
        }

        const savedUser = await createdUser.save();

        return res
           .status(201)
           .json(new ApiResponse(201,savedUser,"User created successfully"));
    
    
    } catch (error) {

        throw new ApiError("Something went wrong", error);
    }

};


const signIn = async (req, res) => {
    try {
        
        const { userName, email, password } = req.body;
    
        if(!userName || !email || !password){
            throw new ApiError(400, "All fields are required")
        }

        const isExistUser = await User.findOne({$or : [{ userName : userName.trim()}, { email : email.trim()}] });

        if(!isExistUser){
            throw new ApiError(400, "user not found")
        }

        const comparePass = bcrypt.compareSync(password, isExistUser.password);

        if(!comparePass){
         throw new ApiError(400, "Invalid password")
        }

        const token = jwt.sign({ id: isExistUser._id}, 
            process.env.ACCESS_TOKEN_SECRET)
            // { expiresIn : process.env.ACCESS_TOKEN_EXPIRY});

        if(!token){
         throw new ApiError(400, "token not found")
        }

        const loggedInUser = await User.findById(isExistUser._id).select("-password");

        const options = {
            httoOnly: true,
            secure: false,
        };

        return res.status(200)
        .cookie("accessToken", token, options)
        .json (new ApiResponse(
            200,
            {
                loggedInUser,
                token
            },
            "user logged in successfully"
        ))



    // return res
    } catch (error) {
        throw new ApiError(400, error);
    }
};

const signOut = async (req, res) => {
    //LOGIC

    const options = {
            httoOnly: true,
            secure: false,
        };

    return res.status(200)
    .clearCookie("accessToken", options)
    .json(new ApiResponse(200, {}, "User logout successfully"))

};

export { register, signIn, signOut };