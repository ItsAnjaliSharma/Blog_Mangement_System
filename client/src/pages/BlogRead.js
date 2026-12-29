import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Container,
  Box,
  Typography,
  Chip,
  Avatar,
  IconButton,
  Button,
  Divider,
  TextField,
  Paper,
  Skeleton,
  useTheme,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ModeEditOutlineOutlinedIcon from "@mui/icons-material/ModeEditOutlineOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import SendIcon from "@mui/icons-material/Send";
import {
  FALLBACK_BLOG_IMAGE,
  formatDate,
  estimateReadTime,
  getInitials,
} from "../utils/blogUtils";

const BlogRead = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const currentUserId = localStorage.getItem("userId");
  const currentUsername = localStorage.getItem("username");

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgSrc, setImgSrc] = useState("");
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const fetchBlog = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/v1/blog/get-blog/${id}`);
      if (data?.success) {
        setBlog(data.blog);
        setImgSrc(data.blog.image || FALLBACK_BLOG_IMAGE);
      }
    } catch (error) {
      toast.error("Could not load article");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleToggleLike = async () => {
    if (!currentUserId) {
      toast.error("Please sign in to like this post");
      navigate("/login");
      return;
    }
    try {
      const { data } = await axios.put(`/api/v1/blog/like/${id}`, {
        userId: currentUserId,
      });
      if (data?.success) {
        setBlog((prev) => ({ ...prev, likes: data.likes }));
      }
    } catch (error) {
      toast.error("Failed to update like");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!currentUserId) {
      toast.error("Please sign in to comment");
      navigate("/login");
      return;
    }
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const { data } = await axios.post(`/api/v1/blog/comment/${id}`, {
        userId: currentUserId,
        username: currentUsername,
        text: commentText,
      });
      if (data?.success) {
        setBlog((prev) => ({ ...prev, comments: data.comments }));
        setCommentText("");
        toast.success("Comment posted");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to add comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const { data } = await axios.delete(
        `/api/v1/blog/comment/${id}/${commentId}`,
        { data: { userId: currentUserId } }
      );
      if (data?.success) {
        setBlog((prev) => ({ ...prev, comments: data.comments }));
        toast.success("Comment removed");
      }
    } catch (error) {
      toast.error("Could not delete comment");
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Skeleton variant="text" width={120} height={36} sx={{ mb: 2 }} />
        <Skeleton variant="text" width="80%" height={56} />
        <Skeleton variant="rectangular" height={360} sx={{ borderRadius: 4, my: 3 }} />
        <Skeleton variant="text" height={28} />
        <Skeleton variant="text" height={28} />
        <Skeleton variant="text" width="60%" height={28} />
      </Container>
    );
  }

  if (!blog) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5" gutterBottom>
          Article not found
        </Typography>
        <Button variant="contained" onClick={() => navigate("/blogs")} sx={{ mt: 2 }}>
          Back to Blogs
        </Button>
      </Container>
    );
  }

  const authorName = blog?.user?.username || "Author";
  const isOwner = Boolean(currentUserId && blog?.user?._id === currentUserId);
  const likes = blog.likes || [];
  const comments = blog.comments || [];
  const isLiked = Boolean(
    currentUserId && likes.some((uid) => uid?.toString() === currentUserId)
  );

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 3, color: "text.secondary" }}
      >
        Back
      </Button>

      {/* Category & Meta */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2, flexWrap: "wrap" }}>
        <Chip label={blog.category || "General"} color="primary" size="small" />
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary" }}>
          <AccessTimeIcon sx={{ fontSize: 16 }} />
          <Typography variant="body2">{estimateReadTime(blog.description)}</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          • {formatDate(blog.createdAt)}
        </Typography>
      </Box>

      {/* Title */}
      <Typography
        variant="h3"
        component="h1"
        sx={{
          fontFamily: '"Merriweather", Georgia, serif',
          fontSize: { xs: "1.85rem", md: "2.6rem" },
          lineHeight: 1.25,
          mb: 3,
        }}
      >
        {blog.title}
      </Typography>

      {/* Author Bar */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          mb: 3.5,
          pb: 2.5,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar sx={{ bgcolor: theme.palette.primary.main, fontWeight: 700 }}>
            {getInitials(authorName)}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              {authorName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Published on {formatDate(blog.createdAt)}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Button
            variant={isLiked ? "contained" : "outlined"}
            color="secondary"
            size="small"
            startIcon={isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
            onClick={handleToggleLike}
          >
            {likes.length} {likes.length === 1 ? "Like" : "Likes"}
          </Button>
          {isOwner && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<ModeEditOutlineOutlinedIcon />}
              onClick={() => navigate(`/blog-details/${blog._id}`)}
            >
              Edit Post
            </Button>
          )}
        </Box>
      </Box>

      {/* Cover Image */}
      <Box
        component="img"
        src={imgSrc || FALLBACK_BLOG_IMAGE}
        alt={blog.title}
        onError={() => setImgSrc(FALLBACK_BLOG_IMAGE)}
        sx={{
          width: "100%",
          maxHeight: 460,
          objectFit: "cover",
          borderRadius: 4,
          mb: 4,
          boxShadow: "0 12px 32px rgba(0,0,0,0.1)",
        }}
      />

      {/* Article Body */}
      <Typography
        variant="body1"
        sx={{
          fontFamily: '"Merriweather", Georgia, serif',
          fontSize: { xs: "1.05rem", md: "1.14rem" },
          lineHeight: 1.9,
          whiteSpace: "pre-line",
          color: theme.palette.text.primary,
          mb: 6,
        }}
      >
        {blog.description}
      </Typography>

      <Divider sx={{ mb: 4 }} />

      {/* Comments Section */}
      <Box>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Discussion ({comments.length})
        </Typography>

        <Paper
          component="form"
          onSubmit={handleAddComment}
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
          }}
        >
          <TextField
            fullWidth
            multiline
            minRows={2}
            placeholder={
              currentUserId
                ? "Share your thoughts on this article..."
                : "Sign in to join the discussion..."
            }
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            variant="standard"
            InputProps={{ disableUnderline: true }}
          />
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
            <Button
              type="submit"
              variant="contained"
              size="small"
              endIcon={<SendIcon />}
              disabled={submittingComment || !commentText.trim()}
            >
              {submittingComment ? "Posting..." : "Post Comment"}
            </Button>
          </Box>
        </Paper>

        {comments.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
            No comments yet. Be the first to share your thoughts!
          </Typography>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {comments.map((comment) => {
              const canDelete =
                currentUserId && comment.user?.toString() === currentUserId;
              return (
                <Paper
                  key={comment._id}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                      <Avatar
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: "0.72rem",
                          bgcolor: theme.palette.primary.main,
                        }}
                      >
                        {getInitials(comment.username)}
                      </Avatar>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {comment.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        • {formatDate(comment.createdAt)}
                      </Typography>
                    </Box>
                    {canDelete && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteComment(comment._id)}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                  <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                    {comment.text}
                  </Typography>
                </Paper>
              );
            })}
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default BlogRead;
