import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  MenuItem,
  Button,
  Chip,
  Pagination,
  CircularProgress,
  IconButton,
  Tooltip,
  Grid
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import api from '../services/api';
import { showNotification } from '../redux/slices/uiSlice';

export default function InteractionHistory() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [interactions, setInteractions] = useState([]);
  const [hcps, setHcps] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Pagination States
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    hcp_id: '',
    sentiment: '',
    interaction_type: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      // Query parameters
      let queryStr = `page=${page}&limit=10`;
      if (filters.hcp_id) queryStr += `&hcp_id=${filters.hcp_id}`;
      if (filters.sentiment) queryStr += `&sentiment=${filters.sentiment}`;
      if (filters.interaction_type) queryStr += `&interaction_type=${filters.interaction_type}`;
      
      const [interRes, hcpRes] = await Promise.all([
        api.get(`/interactions?${queryStr}`),
        api.get('/hcp')
      ]);
      
      setInteractions(interRes.data.items || []);
      setTotalPages(interRes.data.total_pages || 1);
      setHcps(hcpRes.data || []);
    } catch (err) {
      dispatch(showNotification({ message: 'Error loading interaction logs', severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, filters]);

  const handleFilterChange = (field) => (e) => {
    setFilters({ ...filters, [field]: e.target.value });
    setPage(1); // Reset to page 1 on filter
  };

  const handleResetFilters = () => {
    setFilters({ hcp_id: '', sentiment: '', interaction_type: '' });
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this interaction log?")) return;
    try {
      await api.delete(`/interaction/${id}`);
      dispatch(showNotification({ message: 'Log deleted successfully', severity: 'success' }));
      loadData();
    } catch (err) {
      dispatch(showNotification({ message: 'Failed to delete interaction', severity: 'error' }));
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.025em' }}>
            Interaction History
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View, filter, edit or audit your logged doctor interactions
          </Typography>
        </Box>
      </Box>

      {/* FILTER PANEL */}
      <Card sx={{ borderRadius: 4, mb: 3, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <FilterIcon sx={{ mr: 1, color: 'text.secondary' }} />
            <Typography variant="subtitle2" fontWeight={700}>Filter Records</Typography>
          </Box>
          <Grid container spacing={2}>
            
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                size="small"
                label="HCP Doctor"
                value={filters.hcp_id}
                onChange={handleFilterChange('hcp_id')}
              >
                <MenuItem value="">All Doctors</MenuItem>
                {hcps.map((hcp) => (
                  <MenuItem key={hcp.id} value={hcp.id.toString()}>
                    {hcp.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={3}>
              <TextField
                select
                fullWidth
                size="small"
                label="Sentiment"
                value={filters.sentiment}
                onChange={handleFilterChange('sentiment')}
              >
                <MenuItem value="">All Sentiments</MenuItem>
                <MenuItem value="Positive">Positive</MenuItem>
                <MenuItem value="Neutral">Neutral</MenuItem>
                <MenuItem value="Negative">Negative</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={3}>
              <TextField
                select
                fullWidth
                size="small"
                label="Type"
                value={filters.interaction_type}
                onChange={handleFilterChange('interaction_type')}
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="Meeting">Meeting</MenuItem>
                <MenuItem value="Phone">Phone</MenuItem>
                <MenuItem value="Email">Email</MenuItem>
                <MenuItem value="Video">Video</MenuItem>
                <MenuItem value="Seminar">Seminar</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={2} sx={{ display: 'flex', alignItems: 'center' }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={handleResetFilters}
                sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* DATA TABLE */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : interactions.length === 0 ? (
        <Card sx={{ borderRadius: 4, p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">No interactions found matching your filters.</Typography>
        </Card>
      ) : (
        <Box>
          <TableContainer component={Paper} sx={{ borderRadius: 4, overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <Table>
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>HCP Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Discussed Topics</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Sentiment</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {interactions.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight={700}>{row.hcp?.name || 'Unknown'}</Typography>
                        <Typography variant="caption" color="text.secondary">{row.hcp?.specialization}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>{row.interaction_type}</TableCell>
                    <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {row.topics}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.sentiment}
                        size="small"
                        color={row.sentiment.toLowerCase() === 'positive' ? 'success' : row.sentiment.toLowerCase() === 'negative' ? 'error' : 'default'}
                        sx={{ fontSize: 10, fontWeight: 600, height: 20 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                        <Tooltip title="View Details">
                          <IconButton size="small" onClick={() => navigate(`/interaction/${row.id}`)} color="primary">
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Log">
                          <IconButton size="small" onClick={() => navigate(`/edit-interaction/${row.id}`)} color="secondary">
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton size="small" onClick={() => handleDelete(row.id)} color="error">
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination bar */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(e, v) => setPage(v)}
              color="primary"
            />
          </Box>
        </Box>
      )}
    </Box>
  );
}
