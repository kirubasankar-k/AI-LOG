import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Tabs,
  Tab,
  CircularProgress,
  IconButton,
  InputAdornment,
  Alert
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  MedicalServices as MedicalServicesIcon
} from '@mui/icons-material';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  setUser
} from '../redux/slices/authSlice';
import { showNotification } from '../redux/slices/uiSlice';
import api from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  
  const [tab, setTab] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: 'rep@crm.com',
    password: 'password123',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTabChange = (event, newValue) => {
    setTab(newValue);
    if (newValue === 0) {
      setFormData({ name: '', email: 'rep@crm.com', password: 'password123' });
    } else {
      setFormData({ name: '', email: '', password: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (tab === 0) {
      // Login
      dispatch(loginStart());
      try {
        const response = await api.post('/login', {
          name: '',
          email: formData.email,
          password: formData.password
        });
        dispatch(loginSuccess({
          token: response.data.access_token,
          user: { name: formData.email.split('@')[0], email: formData.email }
        }));
        dispatch(showNotification({ message: 'Welcome back!', severity: 'success' }));
        navigate('/');
      } catch (err) {
        const errMsg = err.response?.data?.detail || 'Authentication failed';
        dispatch(loginFailure(errMsg));
        dispatch(showNotification({ message: errMsg, severity: 'error' }));
      }
    } else {
      // Register
      dispatch(registerStart());
      try {
        await api.post('/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password
        });
        dispatch(registerSuccess());
        dispatch(showNotification({ message: 'Registration successful! You can now log in.', severity: 'success' }));
        setTab(0);
        setFormData({ name: '', email: formData.email, password: formData.password });
      } catch (err) {
        const errMsg = err.response?.data?.detail || 'Registration failed';
        dispatch(registerFailure(errMsg));
        dispatch(showNotification({ message: errMsg, severity: 'error' }));
      }
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        bgcolor: '#F8FAFC',
        backgroundImage: 'radial-gradient(at 0% 0%, rgba(37, 99, 235, 0.05) 0px, transparent 50%), radial-gradient(at 50% 0%, rgba(37, 99, 235, 0.03) 0px, transparent 50%)',
        p: 2
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 440, boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ bgcolor: '#2563EB', p: 4, textAlign: 'center', color: '#white' }}>
          <MedicalServicesIcon sx={{ fontSize: 44, mb: 1, color: 'white' }} />
          <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.025em', color: 'white' }}>
            AuraCRM
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.8, color: 'white' }}>
            AI-First Customer Relationship Management for HCPs
          </Typography>
        </Box>
        
        <Tabs
          value={tab}
          onChange={handleTabChange}
          variant="fullWidth"
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Sign In" sx={{ fontWeight: 600 }} />
          <Tab label="Register" sx={{ fontWeight: 600 }} />
        </Tabs>
        
        <CardContent sx={{ p: 4 }}>
          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }}>{error}</Alert>}
          
          {tab === 0 && (
            <Alert severity="info" sx={{ mb: 3, borderRadius: 2.5 }}>
              Default seeder credentials loaded:
              <br />
              <strong>rep@crm.com</strong> / <strong>password123</strong>
            </Alert>
          )}
          
          <form onSubmit={handleSubmit}>
            {tab === 1 && (
              <TextField
                fullWidth
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                margin="normal"
                sx={{ mb: 2 }}
              />
            )}
            
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              margin="normal"
              sx={{ mb: 2 }}
            />
            
            <TextField
              fullWidth
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              required
              margin="normal"
              sx={{ mb: 3 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                py: 1.5,
                fontWeight: 700,
                textTransform: 'none',
                borderRadius: 2.5,
                boxShadow: '0 4px 6px -1px rgb(37 99 235 / 0.2)'
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : tab === 0 ? (
                'Sign In'
              ) : (
                'Create Account'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
