import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Grid,
  MenuItem,
  Paper,
  TextField,
  Typography,
  Chip,
  useTheme,
} from "@mui/material";
import PublishIcon from "@mui/icons-material/Publish";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import toast from "react-hot-toast";
import {
  BLOG_CATEGORIES,
  FALLBACK_BLOG_IMAGE,
  estimateReadTime,
} from "../utils/blogUtils";

const CreateBlog = () => {
  const id = localStorage.getItem("userId");
  const navigate = useNavigate();
  const theme = useTheme();
  const [submitting, setSubmitting] = useState(false);
  const [inputs, setInputs] = useState({
    title: "",
    description: "",
    image: "",
    category: "Technology",
  });

  const handleChange = (e) => {
    setInputs((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!id) {
      toast.error("Please sign in to publish a post");
      navigate("/login");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post("/api/v1/blog/create-blog", {
        title: inputs.title,
        description: inputs.description,
        image: inputs.image,
        category: inputs.category,
        user: id,
      });
      if (data?.success) {
        toast.success("Blog published!");
        navigate("/my-blogs");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to publish blog");
    } finally {
      setSubmitting(false);
    }
  };

  const wordCount = inputs.description.trim().split(/\s+/).filter(Boolean).length;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2, color: "text.secondary" }}
      >
        Back
      </Button>

      <Typography variant="h4" fontWeight={800} gutterBottom>
        Create a New Post
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Share your ideas, tutorials, or stories with the InkFlow community.
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <Paper
            component="form"
            onSubmit={handleSubmit}
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 4 },
              borderRadius: 4,
              border: `1px solid ${theme.palette.divider}`,
              display: "flex",
              flexDirection: "column",
              gap: 2.5,
            }}
          >
            <TextField
              label="Article Title"
              name="title"
              placeholder="e.g., Building Scalable React Apps in 2026"
              value={inputs.title}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              select
              label="Category"
              name="category"
              value={inputs.category}
              onChange={handleChange}
              fullWidth
            >
              {BLOG_CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Cover Image URL"
              name="image"
              placeholder="https://images.unsplash.com/..."
              value={inputs.image}
              onChange={handleChange}
              fullWidth
              required
            />

            <Box>
              <TextField
                label="Content"
                name="description"
                placeholder="Write your article content here..."
                value={inputs.description}
                onChange={handleChange}
                fullWidth
                multiline
                minRows={8}
                required
              />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mt: 0.8, textAlign: "right" }}
              >
                {wordCount} words • {estimateReadTime(inputs.description)}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
              <Button variant="outlined" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<PublishIcon />}
                disabled={submitting}
              >
                {submitting ? "Publishing..." : "Publish Post"}
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Live Preview */}
        <Grid item xs={12} md={5}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
            LIVE CARD PREVIEW
          </Typography>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 4,
              overflow: "hidden",
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Box sx={{ position: "relative", height: 210, bgcolor: "action.hover" }}>
              <Box
                component="img"
                src={inputs.image || FALLBACK_BLOG_IMAGE}
                alt="Preview"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_BLOG_IMAGE;
                }}
                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <Chip
                label={inputs.category || "General"}
                size="small"
                sx={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  bgcolor: "rgba(15, 23, 42, 0.72)",
                  color: "#fff",
                }}
              />
            </Box>
            <Box sx={{ p: 2.5 }}>
              <Typography variant="h6" gutterBottom>
                {inputs.title || "Your compelling headline appears here"}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  display: "-webkit-box",
                  WebkitLineClamp: 4,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {inputs.description ||
                  "Start writing your article to see a live preview of how your post will look in the feed."}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CreateBlog;
