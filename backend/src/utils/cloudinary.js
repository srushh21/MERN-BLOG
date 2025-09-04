//import cloudinary.
import {v2 as cloudinary} from 'cloudinary'
import fs from "fs";
console.log(process.env.CLOUDINARY_CLOUD_NAME);


cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET
  
});


//for uploading.
const uploadOnCloudinary = async(localFilePath) => {
    try {

        if(!localFilePath) return null;

        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto", 

        });

        console.log("file uploaded successfully on cloudinary", response.url);

        if(fs.existsSync(localFilePath)){
            fs.rmSync(localFilePath);
        }
        return response;
        
    } catch (error) {
        console.log("error occur while uploading on cloudinary",error);

        if(fs.existsSync(localFilePath)){
            fs.rmSync(localFilePath);
        }   
        return null; 
        
    }
};

export {uploadOnCloudinary};
