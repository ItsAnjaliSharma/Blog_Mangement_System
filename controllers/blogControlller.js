const mongoose = require("mongoose");
const blogModel = require("../models/blogModel");
const userModel = require("../models/userModel");

// GET ALL BLOGS
exports.getAllBlogsController = async (req, res) => {
  try {
    const blogs = await blogModel
      .find({})
      .populate("user", "-password")
      .sort({ createdAt: -1 });
    if (!blogs) {
      return res.status(200).send({
        success: false,
        message: "No Blogs Found",
      });
    }
    return res.status(200).send({
      success: true,
      BlogCount: blogs.length,
      message: "All Blogs lists",
      blogs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error While Getting Blogs",
      error,
    });
  }
};

// Create Blog
exports.createBlogController = async (req, res) => {
  try {
    const { title, description, image, category, user } = req.body;
    // validation
    if (!title || !description || !image || !user) {
      return res.status(400).send({
        success: false,
        message: "Please Provide All Fields",
      });
    }
    const existingUser = await userModel.findById(user);
    if (!existingUser) {
      return res.status(404).send({
        success: false,
        message: "Unable to find user",
      });
    }

    const newBlog = new blogModel({
      title,
      description,
      image,
      category: category || "General",
      user,
    });
    await newBlog.save();
    existingUser.blogs.push(newBlog._id);
    await existingUser.save();

    return res.status(201).send({
      success: true,
      message: "Blog Created!",
      newBlog,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error While Creating Blog",
      error,
    });
  }
};

// Update Blog
exports.updateBlogController = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, image, category } = req.body;
    const updateFields = {};
    if (title !== undefined) updateFields.title = title;
    if (description !== undefined) updateFields.description = description;
    if (image !== undefined) updateFields.image = image;
    if (category !== undefined) updateFields.category = category;

    const blog = await blogModel
      .findByIdAndUpdate(id, updateFields, { new: true })
      .populate("user", "-password");

    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    return res.status(200).send({
      success: true,
      message: "Blog Updated!",
      blog,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error While Updating Blog",
      error,
    });
  }
};

// Single Blog
exports.getBlogByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await blogModel.findById(id).populate("user", "-password");
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found with this id",
      });
    }
    return res.status(200).send({
      success: true,
      message: "Fetch single blog",
      blog,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error while getting single blog",
      error,
    });
  }
};

// Delete Blog
exports.deleteBlogController = async (req, res) => {
  try {
    const blog = await blogModel
      .findByIdAndDelete(req.params.id)
      .populate("user");

    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    if (blog.user) {
      blog.user.blogs.pull(blog._id);
      await blog.user.save();
    }

    return res.status(200).send({
      success: true,
      message: "Blog Deleted!",
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error While Deleting Blog",
      error,
    });
  }
};

// GET USER BLOG
exports.userBlogControlller = async (req, res) => {
  try {
    const userBlog = await userModel
      .findById(req.params.id)
      .select("-password")
      .populate({
        path: "blogs",
        options: { sort: { createdAt: -1 } },
        populate: { path: "user", select: "-password" },
      });

    if (!userBlog) {
      return res.status(404).send({
        success: false,
        message: "Blogs not found with this id",
      });
    }
    return res.status(200).send({
      success: true,
      message: "User blogs",
      userBlog,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error in user blog",
      error,
    });
  }
};

// Toggle Like Blog
exports.toggleLikeBlogController = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "User ID is required",
      });
    }

    const blog = await blogModel.findById(id);
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    const alreadyLiked = blog.likes.some(
      (uid) => uid.toString() === userId.toString()
    );
    if (alreadyLiked) {
      blog.likes.pull(userId);
    } else {
      blog.likes.push(userId);
    }

    await blog.save();
    return res.status(200).send({
      success: true,
      message: alreadyLiked ? "Like removed" : "Blog liked",
      likes: blog.likes,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error while toggling like",
      error,
    });
  }
};

// Add Comment
exports.addCommentController = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, username, text } = req.body;

    if (!userId || !text || !text.trim()) {
      return res.status(400).send({
        success: false,
        message: "User ID and comment text are required",
      });
    }

    const blog = await blogModel.findById(id);
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    let resolvedUsername = username;
    if (!resolvedUsername) {
      const user = await userModel.findById(userId).select("username");
      resolvedUsername = user?.username || "Anonymous";
    }

    blog.comments.push({
      user: userId,
      username: resolvedUsername,
      text: text.trim(),
    });
    await blog.save();

    return res.status(201).send({
      success: true,
      message: "Comment added",
      comments: blog.comments,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error while adding comment",
      error,
    });
  }
};

// Delete Comment
exports.deleteCommentController = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const { userId } = req.body;

    const blog = await blogModel.findById(id);
    if (!blog) {
      return res.status(404).send({
        success: false,
        message: "Blog not found",
      });
    }

    const comment = blog.comments.id(commentId);
    if (!comment) {
      return res.status(404).send({
        success: false,
        message: "Comment not found",
      });
    }

    if (userId && comment.user.toString() !== userId.toString()) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized to delete this comment",
      });
    }

    blog.comments.pull(commentId);
    await blog.save();

    return res.status(200).send({
      success: true,
      message: "Comment deleted",
      comments: blog.comments,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).send({
      success: false,
      message: "Error while deleting comment",
      error,
    });
  }
};
