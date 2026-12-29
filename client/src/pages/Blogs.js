import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Container,
  Grid,
  InputAdornment,
  MenuItem,
  Skeleton,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BlogCard from "../components/BlogCard";
import { BLOG_CATEGORIES } from "../utils/blogUtils";

const Blogs = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === "dark";
  const currentUserId = localStorage.getItem("userId");

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const getAllBlogs = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const { data } = await axios.get("/api/v1/blog/all-blog", {
        timeout: 6000,
      });
      if (data?.success) {
        setBlogs(data?.blogs || []);
      }
    } catch (error) {
      console.log(error);
      setErrorMsg(
        error?.response?.data?.message ||
          "Could not connect to the backend/database. Make sure MongoDB is running and MONGO_URL is configured."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllBlogs();
  }, []);

  const handleDeleteSuccess = (deletedId) => {
    setBlogs((prev) => prev.filter((b) => b._id !== deletedId));
  };

  const handleLikeUpdate = (blogId, updatedLikes) => {
    setBlogs((prev) =>
      prev.map((b) => (b._id === blogId ? { ...b, likes: updatedLikes } : b))
    );
  };

  const filteredBlogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = blogs.filter((blog) => {
      const matchesCategory =
        selectedCategory === "All" ||
        (blog.category || "General") === selectedCategory;
      const matchesQuery =
        !query ||
        blog.title?.toLowerCase().includes(query) ||
        blog.description?.toLowerCase().includes(query) ||
        blog.user?.username?.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortBy === "most-liked") {
        return (b.likes?.length || 0) - (a.likes?.length || 0);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [blogs, searchQuery, selectedCategory, sortBy]);

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          py: { xs: 5, md: 7 },
          borderBottom: `1px solid ${theme.palette.divider}`,
          background: isDark
            ? "radial-gradient(circle at top right, rgba(79, 70, 229, 0.2), transparent 55%)"
            : "radial-gradient(circle at top right, rgba(79, 70, 229, 0.08), transparent 55%)",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 680 }}>
            <Chip
              icon={<AutoAwesomeIcon fontSize="small" />}
              label="Stories, Ideas & Tutorials"
              size="small"
              color="primary"
              variant="outlined"
              sx={{ mb: 2 }}
            />
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: "2rem", md: "3rem" },
                lineHeight: 1.15,
                mb: 2,
              }}
            >
              Discover thoughtful writing from creators everywhere.
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ fontSize: "1.08rem", mb: 3, lineHeight: 1.7 }}
            >
              Explore articles on technology, design, engineering, and everyday
              craft — or publish your own story in seconds.
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<AddCircleOutlineIcon />}
                onClick={() =>
                  navigate(currentUserId ? "/create-blog" : "/register")
                }
              >
                {currentUserId ? "Write a Post" : "Start Writing"}
              </Button>
              {currentUserId && (
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate("/my-blogs")}
                >
                  My Dashboard
                </Button>
              )}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Search, Filter & Feed */}
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 5 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 2,
            mb: 3,
            alignItems: { md: "center" },
            justifyContent: "space-between",
          }}
        >
          <TextField
            placeholder="Search articles by title, topic, or author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ flexGrow: 1, maxWidth: { md: 440 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            size="small"
            label="Sort by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="newest">Newest First</MenuItem>
            <MenuItem value="oldest">Oldest First</MenuItem>
            <MenuItem value="most-liked">Most Liked</MenuItem>
          </TextField>
        </Box>

        {/* Category Chips */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            flexWrap: "wrap",
            mb: 4,
          }}
        >
          {["All", ...BLOG_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                clickable
                color={active ? "primary" : "default"}
                variant={active ? "filled" : "outlined"}
                onClick={() => setSelectedCategory(cat)}
              />
            );
          })}
        </Box>

        {/* Grid */}
        {loading ? (
          <Grid container spacing={3}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Grid item xs={12} sm={6} md={4} key={n}>
                <Skeleton
                  variant="rectangular"
                  height={360}
                  sx={{ borderRadius: 4 }}
                />
              </Grid>
            ))}
          </Grid>
        ) : errorMsg ? (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              px: 2,
              borderRadius: 4,
              border: `1px dashed ${theme.palette.divider}`,
            }}
          >
            <Typography variant="h6" color="error" gutterBottom>
              Unable to load articles
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              {errorMsg}
            </Typography>
            <Button variant="contained" onClick={getAllBlogs}>
              Retry
            </Button>
          </Box>
        ) : filteredBlogs.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 8,
              px: 2,
              borderRadius: 4,
              border: `1px dashed ${theme.palette.divider}`,
            }}
          >
            <Typography variant="h6" gutterBottom>
              No matching articles found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Try clearing your search filter or be the first to write about this
              topic.
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
            >
              Reset Filters
            </Button>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {filteredBlogs.map((blog) => (
              <Grid item xs={12} sm={6} md={4} key={blog?._id}>
                <BlogCard
                  id={blog?._id}
                  isUser={
                    Boolean(currentUserId) &&
                    currentUserId === blog?.user?._id
                  }
                  title={blog?.title}
                  description={blog?.description}
                  image={blog?.image}
                  category={blog?.category}
                  username={blog?.user?.username || "Author"}
                  time={blog?.createdAt}
                  likes={blog?.likes || []}
                  commentsCount={blog?.comments?.length || 0}
                  onDeleteSuccess={handleDeleteSuccess}
                  onLikeUpdate={handleLikeUpdate}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default Blogs;
