import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  TextField,
  MenuItem,
  Button,
  CircularProgress
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import api from '../services/api';
import { showNotification } from '../redux/slices/uiSlice';

export default function EditInteraction() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [hcps, setHcps] = useState([]);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [interRes, hcpRes] = await Promise.all([
          api.get(`/interaction/${id}`),
          api.get('/hcp')
        ]);
        
        setFormData({
          hcp_id: interRes.data.hcp_id.toString(),
          date: interRes.data.date,
          time: interRes.data.time.substring(0, 5),
          interaction_type: interRes.data.interaction_type,
          topics: interRes.data.topics,
          summary: interRes.data.summary || '',
          sentiment: interRes.data.sentiment,
          materials: interRes.data.materials || '',
          samples: interRes.data.samples || '',
          outcome: interRes.data.outcome,
          follow_up: interRes.data.follow_up || '',
        });
        setHcps(hcpRes.data || []);
      } catch (err) {
        dispatch(showNotification({ message: 'Error loading interaction log details', severity: 'error' }));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id, dispatch]);

  const handleInputChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      const payload = {
        ...formData,
        hcp_id: parseInt(formData.hcp_id, 10)
      };
      await api.put(`/interaction/${id}`, payload);
      dispatch(showNotification({ message: 'Log updated successfully!', severity: 'success' }));
      navigate(`/interaction/${id}`);
    } catch (err) {
      dispatch(showNotification({ message: 'Failed to update interaction', severity: 'error' }));
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box sx={{ mb: 4, display: 'flex', gap: 2, alignItems: 'center' }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/interaction/${id}`)} sx={{ textTransform: 'none' }}>
          Back to Details
        </Button>
      </Box>

      <Card sx={{ borderRadius: 4, maxWidth: 800, mx: 'auto', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'rgba(37,99,235,0.03)' }}>
          <Typography variant="h6" fontWeight={700}>Modify Interaction Details</Typography>
        </Box>
        <CardContent sx={{ p: 4 }}>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2.5}>
              
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Healthcare Professional (HCP) *"
                  value={formData.hcp_id}
                  onChange={handleInputChange('hcp_id')}
                  required
                >
                  {hcps.map((hcp) => (
                    <MenuItem key={hcp.id} value={hcp.id.toString()}>
                      {hcp.name} ({hcp.specialization} - {hcp.hospital})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Interaction Type"
                  value={formData.interaction_type}
                  onChange={handleInputChange('interaction_type')}
                >
                  <MenuItem value="Meeting">Meeting</MenuItem>
                  <MenuItem value="Phone">Phone</MenuItem>
                  <MenuItem value="Email">Email</MenuItem>
                  <MenuItem value="Video">Video</MenuItem>
                  <MenuItem value="Seminar">Seminar</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Date"
                  value={formData.date}
                  onChange={handleInputChange('date')}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="time"
                  label="Time"
                  value={formData.time}
                  onChange={handleInputChange('time')}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Sentiment"
                  value={formData.sentiment}
                  onChange={handleInputChange('sentiment')}
                >
                  <MenuItem value="Positive">Positive</MenuItem>
                  <MenuItem value="Neutral">Neutral</MenuItem>
                  <MenuItem value="Negative">Negative</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Topics Discussed"
                  value={formData.topics}
                  onChange={handleInputChange('topics')}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Materials Shared"
                  value={formData.materials}
                  onChange={handleInputChange('materials')}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Samples Distributed"
                  value={formData.samples}
                  onChange={handleInputChange('samples')}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Outcome"
                  value={formData.outcome}
                  onChange={handleInputChange('outcome')}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Follow-up Actions"
                  value={formData.follow_up}
                  onChange={handleInputChange('follow_up')}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Summary / Notes"
                  value={formData.summary}
                  onChange={handleInputChange('summary')}
                />
              </Grid>

              <Grid item xs={12} sx={{ mt: 2 }}>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={saveLoading}
                  sx={{ py: 1.2, px: 4, fontWeight: 700, borderRadius: 2.5, textTransform: 'none' }}
                >
                  {saveLoading ? <CircularProgress size={20} color="inherit" /> : 'Save Changes'}
                </Button>
              </Grid>

            </Grid>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
