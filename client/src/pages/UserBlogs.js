import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Grid,
  Paper,
  Skeleton,
  Typography,
  useTheme,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import BlogCard from "../components/BlogCard";

const UserBlogs = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const username = localStorage.getItem("username") || "Author";

  const getUserBlogs = async () => {
    setLoading(true);
    try {
      const id = localStorage.getItem("userId");
      if (!id) return;
      const { data } = await axios.get(`/api/v1/blog/user-blog/${id}`);
      if (data?.success) {
        setBlogs(data?.userBlog?.blogs || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUserBlogs();
  }, []);

  const stats = useMemo(() => {
    const totalPosts = blogs.length;
    const totalLikes = blogs.reduce(
      (sum, b) => sum + (b.likes?.length || 0),
      0
    );
    const totalComments = blogs.reduce(
      (sum, b) => sum + (b.comments?.length || 0),
      0
    );
    return { totalPosts, totalLikes, totalComments };
  }, [blogs]);

  const handleDeleteSuccess = (deletedId) => {
    setBlogs((prev) => prev.filter((b) => b._id !== deletedId));
  };

  const handleLikeUpdate = (blogId, updatedLikes) => {
    setBlogs((prev) =>
      prev.map((b) => (b._id === blogId ? { ...b, likes: updatedLikes } : b))
    );
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            {username}&rsquo;s Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your published articles and track engagement.
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => navigate("/create-blog")}
        >
          New Post
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {[
          {
            label: "Published Posts",
            value: stats.totalPosts,
            icon: <ArticleOutlinedIcon color="primary" />,
          },
          {
            label: "Total Likes",
            value: stats.totalLikes,
            icon: <FavoriteBorderIcon color="secondary" />,
          },
          {
            label: "Total Comments",
            value: stats.totalComments,
            icon: <ChatBubbleOutlineIcon color="info" />,
          },
        ].map((stat) => (
          <Grid item xs={12} sm={4} key={stat.label}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: `1px solid ${theme.palette.divider}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography variant="body2" color="text.secondary">
                  {stat.label}
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                  {stat.value}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: 2.5,
                  bgcolor: "action.hover",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {stat.icon}
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* User's Blogs Grid */}
      {loading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map((n) => (
            <Grid item xs={12} sm={6} md={4} key={n}>
              <Skeleton
                variant="rectangular"
                height={360}
                sx={{ borderRadius: 4 }}
              />
            </Grid>
          ))}
        </Grid>
      ) : blogs && blogs.length > 0 ? (
        <Grid container spacing={3}>
          {blogs.map((blog) => (
            <Grid item xs={12} sm={6} md={4} key={blog._id}>
              <BlogCard
                id={blog._id}
                isUser={true}
                title={blog.title}
                description={blog.description}
                image={blog.image}
                category={blog.category}
                username={blog.user?.username || username}
                time={blog.createdAt}
                likes={blog.likes || []}
                commentsCount={blog.comments?.length || 0}
                onDeleteSuccess={handleDeleteSuccess}
                onLikeUpdate={handleLikeUpdate}
              />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Paper
          elevation={0}
          sx={{
            textAlign: "center",
            py: 8,
            px: 3,
            borderRadius: 4,
            border: `1px dashed ${theme.palette.divider}`,
          }}
        >
          <Typography variant="h6" gutterBottom>
            You haven&rsquo;t published any posts yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Write your first article and share it with readers.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddCircleOutlineIcon />}
            onClick={() => navigate("/create-blog")}
          >
            Create Your First Post
          </Button>
        </Paper>
      )}
    </Container>
  );
};

export default UserBlogs;
