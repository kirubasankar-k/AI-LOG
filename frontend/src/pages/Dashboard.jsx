import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Button,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  AddComment as AddCommentIcon,
  People as PeopleIcon,
  SentimentSatisfiedAlt as PositiveIcon,
  SentimentNeutral as NeutralIcon,
  SentimentVeryDissatisfied as NegativeIcon,
  Star as StarIcon,
  MedicalServices as MedicalServicesIcon,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';
import api from '../services/api';
import { showNotification } from '../redux/slices/uiSlice';

export default function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [stats, setStats] = useState({
    totalInteractions: 0,
    totalHcp: 0,
    positiveCount: 0,
    neutralCount: 0,
    negativeCount: 0,
  });
  const [recentInteractions, setRecentInteractions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        // Get interactions
        const interRes = await api.get('/interactions?limit=5');
        const hcpRes = await api.get('/hcp');
        const prodRes = await api.get('/products');
        
        // Fetch all interactions for sentiment calculations
        const allInterRes = await api.get('/interactions?limit=100');
        const items = allInterRes.data.items || [];
        
        const pos = items.filter(i => i.sentiment.toLowerCase() === 'positive').length;
        const neu = items.filter(i => i.sentiment.toLowerCase() === 'neutral').length;
        const neg = items.filter(i => i.sentiment.toLowerCase() === 'negative').length;
        
        setStats({
          totalInteractions: allInterRes.data.total || 0,
          totalHcp: hcpRes.data.length || 0,
          positiveCount: pos,
          neutralCount: neu,
          negativeCount: neg
        });
        
        setRecentInteractions(interRes.data.items || []);
        setProducts(prodRes.data || []);
      } catch (err) {
        dispatch(showNotification({ message: 'Error loading dashboard metrics', severity: 'error' }));
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [dispatch]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Title */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.025em' }}>
            CRM Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Analytics overview of your interactions with Healthcare Professionals (HCP)
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddCommentIcon />}
          onClick={() => navigate('/log-interaction')}
          sx={{ borderRadius: 2.5, fontWeight: 600, textTransform: 'none', px: 3, py: 1.2 }}
        >
          New Interaction Log
        </Button>
      </Box>

      {/* STATS CARDS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 4, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
              <Avatar sx={{ bgcolor: 'rgba(37, 99, 235, 0.1)', color: '#2563EB', width: 56, height: 56, mr: 2 }}>
                <AddCommentIcon />
              </Avatar>
              <Box>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>Total Logs</Typography>
                <Typography variant="h4" fontWeight={800}>{stats.totalInteractions}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 4, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
              <Avatar sx={{ bgcolor: 'rgba(16, 185, 129, 0.1)', color: '#10B981', width: 56, height: 56, mr: 2 }}>
                <PeopleIcon />
              </Avatar>
              <Box>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>Total HCPs</Typography>
                <Typography variant="h4" fontWeight={800}>{stats.totalHcp}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 4, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
              <Avatar sx={{ bgcolor: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', width: 56, height: 56, mr: 2 }}>
                <PositiveIcon />
              </Avatar>
              <Box>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>Positive Sentiment</Typography>
                <Typography variant="h4" fontWeight={800} sx={{ color: '#10B981' }}>
                  {stats.totalInteractions > 0 ? `${Math.round((stats.positiveCount / stats.totalInteractions) * 100)}%` : '0%'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 4, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
              <Avatar sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', width: 56, height: 56, mr: 2 }}>
                <StarIcon sx={{ color: '#EAB308' }} />
              </Avatar>
              <Box>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>Active Products</Typography>
                <Typography variant="h4" fontWeight={800}>{products.length}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* DETAILED GRIDS */}
      <Grid container spacing={3}>
        {/* RECENT INTERACTIONS */}
        <Grid item xs={12} md={7}>
          <Card sx={{ borderRadius: 4, height: '100%' }}>
            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight={700}>Recent Interaction History</Typography>
              <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/history')}>
                View All
              </Button>
            </Box>
            <CardContent sx={{ p: 0 }}>
              {recentInteractions.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">No interactions logged yet.</Typography>
                </Box>
              ) : (
                <List disablePadding>
                  {recentInteractions.map((inter, index) => (
                    <React.Fragment key={inter.id}>
                      <ListItem
                        sx={{
                          py: 2,
                          px: 3,
                          cursor: 'pointer',
                          '&:hover': { bgcolor: 'action.hover' }
                        }}
                        onClick={() => navigate(`/interaction/${inter.id}`)}
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: '#2563EB' }}>
                            {inter.hcp?.name ? inter.hcp.name.split(' ').map(n=>n[0]).join('') : 'D'}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {inter.hcp?.name || 'Unknown HCP'}
                              </Typography>
                              <Chip
                                label={inter.sentiment}
                                size="small"
                                color={
                                  inter.sentiment.toLowerCase() === 'positive'
                                    ? 'success'
                                    : inter.sentiment.toLowerCase() === 'negative'
                                    ? 'error'
                                    : 'default'
                                }
                                sx={{ height: 20, fontSize: 10, fontWeight: 600 }}
                              />
                            </Box>
                          }
                          secondary={
                            <Box sx={{ mt: 0.5, display: 'flex', flexDirection: 'column' }}>
                              <Typography variant="body2" color="text.secondary" noWrap>
                                Discussed: {inter.topics}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                                {inter.date} | {inter.interaction_type}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < recentInteractions.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* PRODUCTS LIST */}
        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 4, height: '100%' }}>
            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" fontWeight={700}>Portfolio Products</Typography>
            </Box>
            <CardContent sx={{ p: 2 }}>
              <List>
                {products.map((prod) => (
                  <ListItem
                    key={prod.id}
                    sx={{
                      mb: 1,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 3,
                      p: 2
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'rgba(37, 99, 235, 0.08)', color: '#2563EB' }}>
                        <MedicalServicesIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="subtitle2" fontWeight={700}>{prod.name}</Typography>
                          <Chip label={prod.category} size="small" sx={{ fontSize: 9, height: 18 }} />
                        </Box>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                          {prod.description}
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
