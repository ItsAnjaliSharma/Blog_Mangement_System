import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Grid,
  MenuItem,
  Paper,
  Skeleton,
  TextField,
  Typography,
  Chip,
  useTheme,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  BLOG_CATEGORIES,
  FALLBACK_BLOG_IMAGE,
  estimateReadTime,
} from "../utils/blogUtils";

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [inputs, setInputs] = useState({
    title: "",
    description: "",
    image: "",
    category: "General",
  });

  const getBlogDetail = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/v1/blog/get-blog/${id}`);
      if (data?.success) {
        setInputs({
          title: data.blog.title || "",
          description: data.blog.description || "",
          image: data.blog.image || "",
          category: data.blog.category || "General",
        });
      }
    } catch (error) {
      toast.error("Failed to load blog details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBlogDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleChange = (e) => {
    setInputs((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.put(`/api/v1/blog/update-blog/${id}`, {
        title: inputs.title,
        description: inputs.description,
        image: inputs.image,
        category: inputs.category,
      });
      if (data?.success) {
        toast.success("Blog updated!");
        navigate("/my-blogs");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update blog");
    } finally {
      setSaving(false);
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
        Update Post
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Refine your article title, category, cover image, or content.
      </Typography>

      {loading ? (
        <Skeleton variant="rectangular" height={420} sx={{ borderRadius: 4 }} />
      ) : (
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
                value={inputs.image}
                onChange={handleChange}
                fullWidth
                required
              />

              <Box>
                <TextField
                  label="Content"
                  name="description"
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
                  color="primary"
                  size="large"
                  startIcon={<SaveIcon />}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </Box>
            </Paper>
          </Grid>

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
                  {inputs.title || "Article Title"}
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
                  {inputs.description}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Container>
  );
};

export default BlogDetails;
