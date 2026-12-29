import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  Box,
  AppBar,
  Toolbar,
  Button,
  Typography,
  IconButton,
  Container,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  useTheme,
} from "@mui/material";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import MenuIcon from "@mui/icons-material/Menu";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import ArticleIcon from "@mui/icons-material/Article";
import CollectionsBookmarkIcon from "@mui/icons-material/CollectionsBookmark";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { useSelector, useDispatch } from "react-redux";
import { authActions } from "../redux/store";
import { getInitials } from "../utils/blogUtils";
import toast from "react-hot-toast";

const Header = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isLogin = useSelector((state) => state.isLogin);
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const username = user?.username || localStorage.getItem("username") || "User";

  const handleLogout = () => {
    setAnchorEl(null);
    setMobileOpen(false);
    dispatch(authActions.logout());
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const navItems = isLogin
    ? [
        { label: "Explore", path: "/blogs", icon: <ArticleIcon fontSize="small" /> },
        {
          label: "My Blogs",
          path: "/my-blogs",
          icon: <CollectionsBookmarkIcon fontSize="small" />,
        },
        {
          label: "Write",
          path: "/create-blog",
          icon: <AddCircleOutlineIcon fontSize="small" />,
        },
      ]
    : [{ label: "Explore", path: "/blogs", icon: <ArticleIcon fontSize="small" /> }];

  const isActive = (path) =>
    location.pathname === path || (path === "/blogs" && location.pathname === "/");

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backdropFilter: "blur(14px)",
          backgroundColor: isDark
            ? "rgba(11, 17, 32, 0.8)"
            : "rgba(255, 255, 255, 0.85)",
          borderBottom: `1px solid ${theme.palette.divider}`,
          color: theme.palette.text.primary,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 70 }, gap: 2 }}>
            {/* Mobile menu button */}
            <IconButton
              edge="start"
              color="inherit"
              aria-label="open navigation menu"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: "none" } }}
            >
              <MenuIcon />
            </IconButton>

            {/* Brand */}
            <Box
              component={Link}
              to="/"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.2,
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #4f46e5 0%, #ec4899 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  boxShadow: "0 4px 12px rgba(79, 70, 229, 0.3)",
                }}
              >
                <AutoStoriesIcon fontSize="small" />
              </Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  background: isDark
                    ? "linear-gradient(90deg, #e0e7ff, #f9a8d4)"
                    : "linear-gradient(90deg, #1e1b4b, #4f46e5)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                InkFlow
              </Typography>
            </Box>

            {/* Desktop Nav */}
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                gap: 1,
                ml: 3,
              }}
            >
              {navItems.map((item) => {
                const active = isActive(item.path);
                return (
                  <Button
                    key={item.path}
                    component={Link}
                    to={item.path}
                    startIcon={item.icon}
                    sx={{
                      px: 2,
                      py: 0.9,
                      borderRadius: "10px",
                      color: active
                        ? theme.palette.primary.main
                        : theme.palette.text.secondary,
                      backgroundColor: active
                        ? isDark
                          ? "rgba(129, 140, 248, 0.14)"
                          : "rgba(79, 70, 229, 0.08)"
                        : "transparent",
                      "&:hover": {
                        backgroundColor: isDark
                          ? "rgba(148, 163, 184, 0.1)"
                          : "rgba(15, 23, 42, 0.05)",
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>

            <Box sx={{ flexGrow: 1 }} />

            {/* Theme toggle */}
            <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
              <IconButton
                onClick={() => dispatch(authActions.toggleTheme())}
                color="inherit"
                sx={{
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: "10px",
                }}
              >
                {isDark ? (
                  <LightModeIcon fontSize="small" sx={{ color: "#fbbf24" }} />
                ) : (
                  <DarkModeIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>

            {/* Auth Controls */}
            {!isLogin ? (
              <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 1 }}>
                <Button
                  component={Link}
                  to="/login"
                  variant="text"
                  color="inherit"
                >
                  Sign In
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  color="primary"
                >
                  Get Started
                </Button>
              </Box>
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Button
                  component={Link}
                  to="/create-blog"
                  variant="contained"
                  size="small"
                  startIcon={<AddCircleOutlineIcon />}
                  sx={{ display: { xs: "none", sm: "inline-flex" } }}
                >
                  New Post
                </Button>
                <Tooltip title={username}>
                  <IconButton
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    sx={{ p: 0.5 }}
                  >
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        fontSize: "0.85rem",
                        fontWeight: 700,
                        bgcolor: theme.palette.primary.main,
                      }}
                    >
                      {getInitials(username)}
                    </Avatar>
                  </IconButton>
                </Tooltip>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                  transformOrigin={{ horizontal: "right", vertical: "top" }}
                  anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                  PaperProps={{
                    sx: { mt: 1, minWidth: 190, borderRadius: 3 },
                  }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Author Account
                    </Typography>
                  </Box>
                  <Divider />
                  <MenuItem
                    onClick={() => {
                      setAnchorEl(null);
                      navigate("/my-blogs");
                    }}
                  >
                    <ListItemIcon>
                      <CollectionsBookmarkIcon fontSize="small" />
                    </ListItemIcon>
                    My Blogs
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      setAnchorEl(null);
                      navigate("/create-blog");
                    }}
                  >
                    <ListItemIcon>
                      <AddCircleOutlineIcon fontSize="small" />
                    </ListItemIcon>
                    Write a Post
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                    <ListItemIcon>
                      <LogoutIcon fontSize="small" color="error" />
                    </ListItemIcon>
                    Logout
                  </MenuItem>
                </Menu>
              </Box>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 260 } }}
      >
        <Box sx={{ p: 2.5, display: "flex", alignItems: "center", gap: 1.2 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: "8px",
              background: "linear-gradient(135deg, #4f46e5 0%, #ec4899 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
            }}
          >
            <AutoStoriesIcon fontSize="small" />
          </Box>
          <Typography variant="h6" fontWeight={800}>
            InkFlow
          </Typography>
        </Box>
        <Divider />
        <List sx={{ px: 1, py: 1.5 }}>
          {navItems.map((item) => (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={isActive(item.path)}
                onClick={() => {
                  setMobileOpen(false);
                  navigate(item.path);
                }}
                sx={{ borderRadius: 2 }}
              >
                <ListItemIcon sx={{ minWidth: 38 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Divider />
        <List sx={{ px: 1, py: 1.5 }}>
          {!isLogin ? (
            <>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => {
                    setMobileOpen(false);
                    navigate("/login");
                  }}
                  sx={{ borderRadius: 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 38 }}>
                    <LoginIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Sign In" />
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => {
                    setMobileOpen(false);
                    navigate("/register");
                  }}
                  sx={{ borderRadius: 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 38 }}>
                    <PersonAddIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Register" />
                </ListItemButton>
              </ListItem>
            </>
          ) : (
            <ListItem disablePadding>
              <ListItemButton
                onClick={handleLogout}
                sx={{ borderRadius: 2, color: "error.main" }}
              >
                <ListItemIcon sx={{ minWidth: 38 }}>
                  <LogoutIcon fontSize="small" color="error" />
                </ListItemIcon>
                <ListItemText primary="Logout" />
              </ListItemButton>
            </ListItem>
          )}
        </List>
      </Drawer>
    </>
  );
};

export default Header;
