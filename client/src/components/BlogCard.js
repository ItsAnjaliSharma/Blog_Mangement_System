import React, { useState } from "react";
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Avatar,
  Typography,
  Box,
  IconButton,
  Chip,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  useTheme,
} from "@mui/material";
import ModeEditOutlineOutlinedIcon from "@mui/icons-material/ModeEditOutlineOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FALLBACK_BLOG_IMAGE,
  formatDate,
  estimateReadTime,
  getInitials,
} from "../utils/blogUtils";

export default function BlogCard({
  title,
  description,
  image,
  category = "General",
  username = "Author",
  time,
  id,
  isUser,
  likes = [],
  commentsCount = 0,
  onDeleteSuccess,
  onLikeUpdate,
}) {
  const theme = useTheme();
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem("userId");

  const [imgSrc, setImgSrc] = useState(image || FALLBACK_BLOG_IMAGE);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [liking, setLiking] = useState(false);

  const isLiked = Boolean(
    currentUserId && likes.some((uid) => uid?.toString() === currentUserId)
  );

  const handleRead = () => {
    navigate(`/blog/${id}`);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    navigate(`/blog-details/${id}`);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      const { data } = await axios.delete(`/api/v1/blog/delete-blog/${id}`);
      if (data?.success) {
        toast.success("Blog deleted");
        setConfirmOpen(false);
        if (onDeleteSuccess) {
          onDeleteSuccess(id);
        }
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete blog");
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleLike = async (e) => {
    e.stopPropagation();
    if (!currentUserId) {
      toast.error("Please sign in to like posts");
      navigate("/login");
      return;
    }
    if (liking) return;
    setLiking(true);
    try {
      const { data } = await axios.put(`/api/v1/blog/like/${id}`, {
        userId: currentUserId,
      });
      if (data?.success && onLikeUpdate) {
        onLikeUpdate(id, data.likes);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not update like");
    } finally {
      setLiking(false);
    }
  };

  return (
    <>
      <Card
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          border: `1px solid ${theme.palette.divider}`,
          boxShadow:
            theme.palette.mode === "dark"
              ? "0 4px 20px rgba(0,0,0,0.25)"
              : "0 4px 20px rgba(15, 23, 42, 0.04)",
          transition: "transform 0.22s ease, box-shadow 0.22s ease",
          overflow: "hidden",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow:
              theme.palette.mode === "dark"
                ? "0 14px 30px rgba(0,0,0,0.45)"
                : "0 14px 30px rgba(15, 23, 42, 0.09)",
          },
        }}
      >
        {/* Cover Image */}
        <Box
          onClick={handleRead}
          sx={{
            position: "relative",
            cursor: "pointer",
            overflow: "hidden",
            height: 200,
            bgcolor: "action.hover",
          }}
        >
          <CardMedia
            component="img"
            height="200"
            image={imgSrc}
            alt={title}
            onError={() => setImgSrc(FALLBACK_BLOG_IMAGE)}
            sx={{
              objectFit: "cover",
              transition: "transform 0.35s ease",
              "&:hover": { transform: "scale(1.04)" },
            }}
          />
          <Chip
            label={category || "General"}
            size="small"
            sx={{
              position: "absolute",
              top: 12,
              left: 12,
              backdropFilter: "blur(8px)",
              backgroundColor: "rgba(15, 23, 42, 0.72)",
              color: "#fff",
              fontSize: "0.72rem",
              height: 26,
            }}
          />
          {isUser && (
            <Box
              sx={{
                position: "absolute",
                top: 10,
                right: 10,
                display: "flex",
                gap: 0.5,
                bgcolor: "rgba(15, 23, 42, 0.65)",
                backdropFilter: "blur(8px)",
                borderRadius: "10px",
                p: 0.3,
              }}
            >
              <Tooltip title="Edit post">
                <IconButton
                  size="small"
                  onClick={handleEdit}
                  sx={{ color: "#e0e7ff" }}
                >
                  <ModeEditOutlineOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete post">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmOpen(true);
                  }}
                  sx={{ color: "#fda4af" }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>

        {/* Content */}
        <CardContent
          onClick={handleRead}
          sx={{
            flexGrow: 1,
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            p: 2.5,
            pb: 1.5,
          }}
        >
          {/* Author + Meta */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1.5,
              gap: 1,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Avatar
                sx={{
                  width: 30,
                  height: 30,
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  bgcolor: theme.palette.primary.main,
                }}
              >
                {getInitials(username)}
              </Avatar>
              <Box>
                <Typography variant="subtitle2" lineHeight={1.2}>
                  {username}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(time)}
                </Typography>
              </Box>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.4,
                color: "text.secondary",
              }}
            >
              <AccessTimeIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption">
                {estimateReadTime(description)}
              </Typography>
            </Box>
          </Box>

          <Typography
            variant="h6"
            gutterBottom
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              lineHeight: 1.35,
              mb: 1,
            }}
          >
            {title}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              lineHeight: 1.6,
            }}
          >
            {description}
          </Typography>
        </CardContent>

        {/* Actions */}
        <CardActions
          sx={{
            px: 2.5,
            pb: 2,
            pt: 0.5,
            justifyContent: "space-between",
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <IconButton
                size="small"
                onClick={handleToggleLike}
                color={isLiked ? "secondary" : "default"}
              >
                {isLiked ? (
                  <FavoriteIcon fontSize="small" />
                ) : (
                  <FavoriteBorderIcon fontSize="small" />
                )}
              </IconButton>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                {likes.length}
              </Typography>
            </Box>

            <Box
              onClick={handleRead}
              sx={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                ml: 0.5,
              }}
            >
              <IconButton size="small">
                <ChatBubbleOutlineIcon fontSize="small" />
              </IconButton>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                {commentsCount}
              </Typography>
            </Box>
          </Box>

          <Button
            size="small"
            endIcon={<ArrowForwardIcon fontSize="small" />}
            onClick={handleRead}
            sx={{ fontWeight: 600 }}
          >
            Read
          </Button>
        </CardActions>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Delete this post?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete &ldquo;{title}&rdquo;? This
            action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
