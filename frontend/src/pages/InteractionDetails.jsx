import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Button,
  Chip,
  Divider,
  Avatar,
  CircularProgress,
  Paper
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Person as PersonIcon,
  CalendarToday as DateIcon,
  AccessTime as TimeIcon,
  SentimentSatisfied as SentimentIcon,
  FolderZip as MaterialsIcon,
  LocalPharmacy as SamplesIcon,
  CheckCircle as OutcomeIcon,
  ListAlt as FollowUpIcon,
  AutoAwesome as SparklesIcon
} from '@mui/icons-material';
import api from '../services/api';
import { showNotification } from '../redux/slices/uiSlice';

export default function InteractionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [interaction, setInteraction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDetail() {
      try {
        setLoading(true);
        const res = await api.get(`/interaction/${id}`);
        setInteraction(res.data);
      } catch (err) {
        dispatch(showNotification({ message: 'Error loading interaction details', severity: 'error' }));
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id, dispatch]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!interaction) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="body1">Interaction not found.</Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/history')} sx={{ mt: 2 }}>
          Back to History
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Top controls */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/history')} sx={{ textTransform: 'none' }}>
          Back to History
        </Button>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/edit-interaction/${interaction.id}`)}
          sx={{ borderRadius: 2.5, textTransform: 'none', px: 3 }}
        >
          Edit Log
        </Button>
      </Box>

      {/* DETAILS CARD */}
      <Grid container spacing={3}>
        
        {/* HCP & Overview */}
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, mb: 3 }}>
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Avatar sx={{ bgcolor: '#2563EB', width: 64, height: 64, mx: 'auto', mb: 2 }}>
                <PersonIcon sx={{ fontSize: 36 }} />
              </Avatar>
              <Typography variant="h5" fontWeight={800}>{interaction.hcp?.name}</Typography>
              <Typography variant="subtitle2" color="primary.main" sx={{ mb: 2 }}>
                {interaction.hcp?.specialization}
              </Typography>
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">HOSPITAL</Typography>
                  <Typography variant="body2" fontWeight={600}>{interaction.hcp?.hospital}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">CITY</Typography>
                  <Typography variant="body2" fontWeight={600}>{interaction.hcp?.city}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">PHONE</Typography>
                  <Typography variant="body2" fontWeight={600}>{interaction.hcp?.phone}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Meeting Content Details */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 4, mb: 3 }}>
            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight={700}>Meeting Audit Log</Typography>
              <Chip
                label={interaction.sentiment}
                color={
                  interaction.sentiment.toLowerCase() === 'positive'
                    ? 'success'
                    : interaction.sentiment.toLowerCase() === 'negative'
                    ? 'error'
                    : 'default'
                }
                sx={{ fontWeight: 600 }}
              />
            </Box>
            <CardContent sx={{ p: 4 }}>
              <Grid container spacing={3}>
                
                {/* Meta details */}
                <Grid item xs={12} sm={4} sx={{ display: 'flex', alignItems: 'center' }}>
                  <DateIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" block>DATE</Typography>
                    <Typography variant="body2" fontWeight={600}>{interaction.date}</Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={4} sx={{ display: 'flex', alignItems: 'center' }}>
                  <TimeIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" block>TIME</Typography>
                    <Typography variant="body2" fontWeight={600}>{interaction.time}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={4} sx={{ display: 'flex', alignItems: 'center' }}>
                  <SentimentIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" block>TYPE</Typography>
                    <Typography variant="body2" fontWeight={600}>{interaction.interaction_type}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Divider />
                </Grid>

                {/* Topics discussed */}
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary" block>TOPICS / PRODUCTS DISCUSSED</Typography>
                  <Typography variant="body1" fontWeight={700} sx={{ mt: 0.5 }}>
                    {interaction.topics}
                  </Typography>
                </Grid>

                {/* AI Summary / Notes */}
                <Grid item xs={12}>
                  <Box sx={{ p: 2.5, bgcolor: 'action.hover', borderRadius: 3, borderLeft: '4px solid #2563EB' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <SparklesIcon sx={{ color: '#2563EB', mr: 1, fontSize: 18 }} />
                      <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                        Executive CRM Summary
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                      {interaction.summary || 'No summary was generated.'}
                    </Typography>
                  </Box>
                </Grid>

                {/* Outcome */}
                <Grid item xs={12} sx={{ display: 'flex', gap: 1.5 }}>
                  <OutcomeIcon sx={{ color: '#10B981', mt: 0.5 }} />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>Outcome</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {interaction.outcome}
                    </Typography>
                  </Box>
                </Grid>

                {/* Follow-up actions */}
                <Grid item xs={12} sx={{ display: 'flex', gap: 1.5 }}>
                  <FollowUpIcon sx={{ color: '#F59E0B', mt: 0.5 }} />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>Follow-up Actions</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {interaction.follow_up || 'No follow-up action listed.'}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Divider />
                </Grid>

                {/* Shared Items */}
                <Grid item xs={12} sm={6} sx={{ display: 'flex', gap: 1.5 }}>
                  <MaterialsIcon sx={{ color: '#3B82F6' }} />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>Materials Shared</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {interaction.materials || 'None'}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} sx={{ display: 'flex', gap: 1.5 }}>
                  <SamplesIcon sx={{ color: '#EF4444' }} />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>Samples Distributed</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {interaction.samples || 'None'}
                    </Typography>
                  </Box>
                </Grid>

              </Grid>
            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </Box>
  );
}
