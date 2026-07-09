import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Tooltip,
  useTheme,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  AddComment as AddCommentIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
  Notifications as NotificationsIcon,
  Logout as LogoutIcon,
  MedicalServices as MedicalServicesIcon
} from '@mui/icons-material';
import { toggleDarkMode, toggleSidebar, hideNotification } from '../redux/slices/uiSlice';
import { logout } from '../redux/slices/authSlice';

const sidebarWidth = 240;

export default function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  const { darkMode, sidebarOpen, notification } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchorEl, setNotifAnchorEl] = useState(null);
  
  // Custom MUI Theme based on primary color #2563EB
  const muiTheme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: '#2563EB',
      },
      background: {
        default: darkMode ? '#0F172A' : '#F8FAFC',
        paper: darkMode ? '#1E293B' : '#FFFFFF',
      },
    },
    typography: {
      fontFamily: 'Inter, system-ui, sans-serif',
    },
    shape: {
      borderRadius: 12,
    },
  });

  const handleProfileMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleProfileMenuClose = () => setAnchorEl(null);
  
  const handleNotifMenuOpen = (event) => setNotifAnchorEl(event.currentTarget);
  const handleNotifMenuClose = () => setNotifAnchorEl(null);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Log Interaction', icon: <AddCommentIcon />, path: '/log-interaction' },
    { text: 'Interaction History', icon: <HistoryIcon />, path: '/history' },
    { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
    { text: 'Profile', icon: <PersonIcon />, path: '/profile' },
  ];

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* TOP NAVBAR */}
        <AppBar
          position="fixed"
          sx={{
            zIndex: (theme) => theme.zIndex.drawer + 1,
            boxShadow: '0 1px 3px 0 rgba(0,0,0,0.05)',
            backgroundColor: (theme) => theme.palette.background.paper,
            color: (theme) => theme.palette.text.primary,
            borderBottom: '1px solid',
            borderColor: (theme) => theme.palette.mode === 'dark' ? '#334155' : '#E2E8F0',
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={() => dispatch(toggleSidebar())}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            
            <MedicalServicesIcon sx={{ color: '#2563EB', mr: 1, fontSize: 28 }} />
            <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 700, letterSpacing: '-0.025em', display: 'flex', alignItems: 'center' }}>
              Aura<span style={{ color: '#2563EB' }}>CRM</span>
              <Typography variant="caption" sx={{ ml: 1, px: 1, py: 0.2, bgcolor: 'primary.light', color: 'primary.contrastText', borderRadius: 10, fontSize: 10, fontWeight: 700 }}>
                AI-FIRST
              </Typography>
            </Typography>
            
            <Box sx={{ flexGrow: 1 }} />
            
            {/* Dark Mode toggle */}
            <Tooltip title="Toggle Theme">
              <IconButton color="inherit" onClick={() => {
                dispatch(toggleDarkMode());
                document.body.classList.toggle('dark-mode');
              }} sx={{ mr: 1 }}>
                {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
              </IconButton>
            </Tooltip>
            
            {/* Notifications */}
            <Tooltip title="Notifications">
              <IconButton color="inherit" onClick={handleNotifMenuOpen} sx={{ mr: 1 }}>
                <Badge badgeContent={2} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>
            
            {/* User Profile */}
            <Tooltip title="Profile Account">
              <IconButton onClick={handleProfileMenuOpen} sx={{ p: 0 }}>
                <Avatar sx={{ bgcolor: '#2563EB', width: 36, height: 36, fontSize: 14 }}>
                  {user?.name ? user.name.split(' ').map(n=>n[0]).join('') : 'R'}
                </Avatar>
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        {/* SIDEBAR DRAWER */}
        <Drawer
          variant="persistent"
          open={sidebarOpen}
          sx={{
            width: sidebarWidth,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: {
              width: sidebarWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: (theme) => theme.palette.mode === 'dark' ? '#334155' : '#E2E8F0',
            },
          }}
        >
          <Toolbar />
          <Box sx={{ overflow: 'auto', p: 1.5 }}>
            <List>
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      onClick={() => navigate(item.path)}
                      sx={{
                        borderRadius: 2.5,
                        backgroundColor: isActive ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                        color: isActive ? '#2563EB' : 'inherit',
                        '&:hover': {
                          backgroundColor: isActive ? 'rgba(37, 99, 235, 0.12)' : (theme) => theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                        },
                      }}
                    >
                      <ListItemIcon sx={{ color: isActive ? '#2563EB' : 'inherit', minWidth: 40 }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.text}
                        primaryTypographyProps={{ fontSize: 14, fontWeight: isActive ? 600 : 500 }}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
            
            <Divider sx={{ my: 2 }} />
            
            <List>
              <ListItem disablePadding>
                <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2.5, color: 'error.main' }}>
                  <ListItemIcon sx={{ color: 'error.main', minWidth: 40 }}>
                    <LogoutIcon />
                  </ListItemIcon>
                  <ListItemText primary="Sign Out" primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} />
                </ListItemButton>
              </ListItem>
            </List>
          </Box>
        </Drawer>

        {/* MAIN CONTENT PANELS */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            mt: 8,
            transition: (theme) => theme.transitions.create('margin', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
            marginLeft: sidebarOpen ? 0 : `-${sidebarWidth}px`,
          }}
        >
          <Box className="fade-in-up">
            {children}
          </Box>
        </Box>

        {/* Menus */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleProfileMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={() => { handleProfileMenuClose(); navigate('/profile'); }}>My Profile</MenuItem>
          <MenuItem onClick={() => { handleProfileMenuClose(); navigate('/settings'); }}>Settings</MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>Log Out</MenuItem>
        </Menu>

        <Menu
          anchorEl={notifAnchorEl}
          open={Boolean(notifAnchorEl)}
          onClose={handleNotifMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{ sx: { width: 280, p: 1 } }}
        >
          <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 600 }}>Notifications</Typography>
          <Divider />
          <MenuItem onClick={handleNotifMenuClose} sx={{ py: 1.5, borderRadius: 2 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Seeding Successful</Typography>
              <Typography variant="caption" color="text.secondary">Database loaded with sample HCP & Products data.</Typography>
            </Box>
          </MenuItem>
          <MenuItem onClick={handleNotifMenuClose} sx={{ py: 1.5, borderRadius: 2 }}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Welcome to AuraCRM</Typography>
              <Typography variant="caption" color="text.secondary">AI assistant is active and connected to Groq.</Typography>
            </Box>
          </MenuItem>
        </Menu>

        {/* Global Toast Notifications */}
        <Snackbar
          open={Boolean(notification)}
          autoHideDuration={4000}
          onClose={() => dispatch(hideNotification())}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          {notification ? (
            <Alert
              onClose={() => dispatch(hideNotification())}
              severity={notification.severity}
              variant="filled"
              sx={{ width: '100%', borderRadius: 3 }}
            >
              {notification.message}
            </Alert>
          ) : undefined}
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}
