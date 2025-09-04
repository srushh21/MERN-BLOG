import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponce.js";
import Post from "../models/post.model.js";

const createPost = async (req, res) => {
  try {
    // title, content from req.body
    const { title, content } = req.body;

    // if any detail is missing then error
    if (!title || !content) {
      throw new ApiError(404, "All fields are required");
    }

    // postImagePath from req.file using multer
    const postImagePath = req.file?.path;

    // if path missing then error
    if (!postImagePath) {
      throw new ApiError(404, "Post image path not found");
    }

    // upload on cloudinary
    const postImage = await uploadOnCloudinary(postImagePath);

    // if missing then error
    if (!postImage) {
      throw new ApiError(404, "PostImage from cloudinary not found");
    }

    // create slug logic
    const slug = req.body.title
      .split(" ")
      .join("-")
      .toLowerCase()
      .replace(/[^a-zA-Z0-9-]/g, "");

    // Post.create method
    const post = await Post.create({
      title,
      content,
      postImage: postImage.url,
      userId: req.user._id,
      slug,
    });

    // if process failed then error
    if (!post) {
      throw new ApiError(400, "post creation process failed");
    }

    // return res
    return res
      .status(201)
      .json(new ApiResponse(201, post, "post created successfully"));
  } catch (error) {
    throw new ApiError(400, error.message);
  }
};

const deletePost = async (req, res) => {
  try {
    // postId -> req.params
    const postId = req.params.postId;

    // if postId missing then error
    if (!postId) {
      throw new ApiError(404, "postId not found");
    }

    // Post.findById method to check post in database
    const post = await Post.findById(postId);

    // if post not found then error
    if (!post) {
      throw new ApiError(404, "post not found");
    }
    console.log(post)

    // you are not allowed to delete (delete access logic)
    if (post.userId.toString() !== req.user?._id.toString()) {
      throw new ApiError(400, "You are not allowed to delete post");
    }

    // post.findByIdAndDelete method
    await Post.findByIdAndDelete(postId);

    // return res
    return res
      .status(200)
      .json(new ApiResponse(200, {}, "post deleted successfully"));
  } catch (error) {
    throw new ApiError(400, error.message);
  }
};


const getAllPosts = async (req, res) => {
  try {
    // Extract pagination & sorting parameters from query
    const startIndex = parseInt(req.query.startIndex) || 0;
    const limit = parseInt(req.query.limit) || 9;
    const sortDirection = req.query.order === "asc" ? 1 : -1;

    // Fetch posts from database
    const allPosts = await Post.find()
      .sort({ updatedAt: sortDirection }) // Sort by updatedAt field
      .skip(startIndex) // skip 'startIndex' number of posts
      .limit(limit); // Limit results to 'limit'

    // If no posts found, throw error
    if (!allPosts) {
      throw new ApiError(404, "Posts not found");
    }

    // Count total posts in the collection (for pagination info)
    const totalPosts = await Post.countDocuments();

    // return res
    return res.status(200).json(
      new ApiResponse(
        200,
        {
          allPosts,
          totalPosts,
        },
        "Posts are fetched successfully"
      )
    );
  } catch (error) {
    throw new ApiError(400, error.message);
  }
};


const getPostById = async (req, res) => {
  try {
    // postId -> req.params
    const postId = req.params.postId;

    // if postId missing then error
    if (!postId) {
      throw new ApiError(400, "postId not found");
    }

    // Post.findById
    const post = await Post.findById(postId);

    // if post not found then error
    if (!post) {
      throw new ApiError(400, "post not found");
    }


    
    // return res
    return res
      .status(200)
      .json(new ApiResponse(200, post, "required post is fetched successfully"));
  } catch (error) {
    throw new ApiError(400, error.message);
  }
};


export { createPost, deletePost, getAllPosts, getPostById };

