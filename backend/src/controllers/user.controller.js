
import { ApiError } from "../utils/ApiError.js";
import User from "../models/user.model.js";
import { ApiResponse } from "../utils/ApiResponce.js";
import bcrypt from "bcryptjs";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

// import validator from 'validator';
// import jwt from "jsonwebtoken";




const updateDetails = async (req, res ) => {
    //logic
    try {
        const { userName, email } = req.body;
        if(!userName || !email){
            throw new ApiError(400, "All field are required")
        }

        const updateUser = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set : {
                    userName : userName.trim(),
                    email : email.trim()
                }
            },
            {new : true}
        )

        if(!updateUser){
            throw new ApiError(400, "user updation process failed")
        }

        const user = await updateUser.save();

        return res.status(200)
        .json(new ApiResponse(200, user, "User updated successfully"))
    
    } catch (error) {
        throw new ApiError(400, error.message);
    }
}


const updateUserImage = async (req, res ) => {
    //logic
    try {
        const userImagePath = req.file?.path;

        if(!userImagePath){
            throw new ApiError(404, "user image path not found");
        }

        const userImage = await uploadOnCloudinary(userImagePath);

        if(!userImage){
            throw new ApiError(404, "user image from cloudinary not found");
        }
        
        //findByIdAndUpdate(filter, update, options)
        const updateUser = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set: {
                    userImage : userImage.url
                }
            },
            {new : true}
        ).select("-password");

        if(!updateUser) {
            throw new ApiError(400, "userImage updation process failed");
        }

        return res
           .status(200)
           .json(
              new ApiResponse(200, updateUser, "userImage uploaded successfully")
           );
        
    
    
    } catch (error) {
        throw new ApiError(400, error.message)
    }
};

const changePassword = async (req, res ) => {
    //logic
    try {

        const { oldPass ,newPass} = req.body;
        console.log(req.body);
        

        if(!oldPass || !newPass){
            throw new ApiError(400, "all fields are required")
        }

        const user = await User.findById(req.user?._id);

        if(!user){
            throw new ApiError(400, "Invalid user")
        }

        console.log("user",user);
        console.log("before");
        
        

        const comparePass = bcrypt.compareSync(oldPass, user.password)
        console.log("after");
        console.log("compare", comparePass);
        

        if(!comparePass){
            throw new ApiError(400, "passwoed not match")
        }

        const hashNewPass = bcrypt.hashSync(newPass, 10);

        user.password = hashNewPass;


        await user.save();
        
        return res.status(200)
        .json(new ApiResponse(200, {}, "password changed successfully"))

    } catch(error) {
        throw new ApiError(400, error.message)
    }
};

const deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.user?._id, { new: true });

        const Options = {
            httpOnly: true,
            secure: false
        }

        return res.status(200)
            .clearCookie("accessToken", Options)
            .json(new ApiResponse(200, {}, "User Deleted successsfully"))

    } catch (error) {
        throw new ApiError(400, error.message)

    }

};


export  { updateDetails, updateUserImage, changePassword, deleteUser}