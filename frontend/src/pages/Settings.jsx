import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  Button,
  Divider,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Grid
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Sync as SyncIcon,
  NotificationsActive as NotifIcon,
  Storage as StorageIcon
} from '@mui/icons-material';
import { showNotification } from '../redux/slices/uiSlice';

export default function Settings() {
  const dispatch = useDispatch();
  const [sync, setSync] = useState(true);
  const [notifs, setNotifs] = useState(true);
  const [offline, setOffline] = useState(false);
  const [language, setLanguage] = useState('en');

  const handleClearCache = () => {
    dispatch(showNotification({ message: 'Local storage cache cleared!', severity: 'success' }));
  };

  const handleSaveSettings = () => {
    dispatch(showNotification({ message: 'CRM settings saved successfully!', severity: 'success' }));
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.025em' }}>
          CRM Settings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Configure synchronization, notifications, and localization settings
        </Typography>
      </Box>

      <Card sx={{ borderRadius: 4, maxWidth: 800, mx: 'auto', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center' }}>
          <SettingsIcon sx={{ mr: 1, color: '#2563EB' }} />
          <Typography variant="h6" fontWeight={700}>System Settings</Typography>
        </Box>
        <CardContent sx={{ p: 4 }}>
          <Grid container spacing={3}>
            
            {/* Sync Settings */}
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <SyncIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                <Typography variant="subtitle2" fontWeight={700}>Synchronization</Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <FormControlLabel
                  control={<Switch checked={sync} onChange={(e) => setSync(e.target.checked)} color="primary" />}
                  label="Auto Sync to Cloud CRM"
                />
                <FormControlLabel
                  control={<Switch checked={offline} onChange={(e) => setOffline(e.target.checked)} color="primary" />}
                  label="Enable Offline Queue Mode"
                />
              </Box>
            </Grid>

            {/* Notifications */}
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <NotifIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                <Typography variant="subtitle2" fontWeight={700}>Alerts & Sounds</Typography>
              </Box>
              <FormControlLabel
                control={<Switch checked={notifs} onChange={(e) => setNotifs(e.target.checked)} color="primary" />}
                label="Enable Audio Transcribing Sound Effects"
              />
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            {/* Localization */}
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle2" fontWeight={700}>Language & Localization</Typography>
              </Box>
              <FormControl fullWidth size="small">
                <InputLabel>Language</InputLabel>
                <Select
                  value={language}
                  label="Language"
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <MenuItem value="en">English (US)</MenuItem>
                  <MenuItem value="es">Español (ES)</MenuItem>
                  <MenuItem value="fr">Français (FR)</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Storage */}
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <StorageIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                <Typography variant="subtitle2" fontWeight={700}>CRM Storage Cache</Typography>
              </Box>
              <Typography variant="caption" color="text.secondary" block sx={{ mb: 1.5 }}>
                Free up space by clearing local audio logs and drafts.
              </Typography>
              <Button variant="outlined" color="error" size="small" onClick={handleClearCache} sx={{ textTransform: 'none' }}>
                Clear Local Cache
              </Button>
            </Grid>

            <Grid item xs={12} sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleSaveSettings}
                sx={{ py: 1.2, px: 4, fontWeight: 700, borderRadius: 2.5, textTransform: 'none' }}
              >
                Save Settings
              </Button>
            </Grid>

          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
}
