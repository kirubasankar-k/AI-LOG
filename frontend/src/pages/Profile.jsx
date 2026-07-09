import React from 'react';
import { useSelector } from 'react-redux';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Badge as BadgeIcon,
  Star as StarIcon
} from '@mui/icons-material';

export default function Profile() {
  const { user } = useSelector((state) => state.auth);

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.025em' }}>
          My Profile
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your Representative account information and metrics
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Profile Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, textAlign: 'center', p: 3, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: '#2563EB',
                  width: 96,
                  height: 96,
                  mx: 'auto',
                  mb: 2.5,
                  boxShadow: '0 10px 15px -3px rgb(37 99 235 / 0.15)'
                }}
              >
                {user?.name ? user.name.split(' ').map(n=>n[0]).join('') : 'REP'}
              </Avatar>
              <Typography variant="h5" fontWeight={800}>{user?.name || 'Alexander Fleming'}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Senior Medical Representative
              </Typography>
              <Divider />
              
              <Box sx={{ py: 2, display: 'flex', justifyContent: 'space-around' }}>
                <Box>
                  <Typography variant="h6" fontWeight={800} color="primary.main">14</Typography>
                  <Typography variant="caption" color="text.secondary">Territories</Typography>
                </Box>
                <Divider orientation="vertical" flexItem />
                <Box>
                  <Typography variant="h6" fontWeight={800} color="primary.main">88%</Typography>
                  <Typography variant="caption" color="text.secondary">Rep Score</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Detailed account metrics */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 4, height: '100%', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center' }}>
              <StarIcon sx={{ mr: 1, color: '#2563EB' }} />
              <Typography variant="h6" fontWeight={700}>Account Details</Typography>
            </Box>
            <CardContent sx={{ p: 4 }}>
              <Grid container spacing={3}>
                
                <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                  <PersonIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" block>FULL NAME</Typography>
                    <Typography variant="body1" fontWeight={600}>{user?.name || 'Alexander Fleming'}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                  <EmailIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" block>EMAIL ADDRESS</Typography>
                    <Typography variant="body1" fontWeight={600}>{user?.email || 'rep@crm.com'}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                  <BadgeIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" block>DESIGNATION</Typography>
                    <Typography variant="body1" fontWeight={600}>Senior Medical Representative</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                  <StarIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" block>PRIMARY DIVISION</Typography>
                    <Typography variant="body1" fontWeight={600}>Cardiovascular Therapies</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Divider />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    Assigned Medical Centers
                  </Typography>
                  <List dense>
                    <ListItem disableGutters>
                      <ListItemText primary="St. Jude Hospital" secondary="Main Cardiovascular Wing" />
                    </ListItem>
                    <ListItem disableGutters>
                      <ListItemText primary="Seattle Grace Hospital" secondary="General Surgery Clinic" />
                    </ListItem>
                    <ListItem disableGutters>
                      <ListItemText primary="City General Clinic" secondary="Pediatric Division" />
                    </ListItem>
                  </List>
                </Grid>

              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
