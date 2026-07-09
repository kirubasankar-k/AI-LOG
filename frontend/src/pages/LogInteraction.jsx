import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  MenuItem,
  Button,
  Divider,
  Paper,
  Avatar,
  Chip,
  LinearProgress,
  IconButton,
  InputAdornment,
  CircularProgress,
  Tooltip
} from '@mui/material';
import {
  Save as SaveIcon,
  RotateLeft as ResetIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Send as SendIcon,
  AttachFile as AttachFileIcon,
  CheckCircle as CheckCircleIcon,
  AutoAwesome as SparklesIcon,
  AudioFile as AudioIcon
} from '@mui/icons-material';
import {
  setFormField,
  autofillForm,
  resetForm,
  saveInteractionStart,
  saveInteractionSuccess,
  saveInteractionFailure
} from '../redux/slices/interactionSlice';
import {
  addMessage,
  chatStart,
  chatSuccess,
  chatFailure,
  clearExtraction
} from '../redux/slices/chatSlice';
import { showNotification } from '../redux/slices/uiSlice';
import api from '../services/api';

export default function LogInteraction() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // States from Redux
  const form = useSelector((state) => state.interaction.form);
  const saveLoading = useSelector((state) => state.interaction.loading);
  const { chatHistory, extractedEntities, confidenceScore, detectedIntent, loading: chatLoading } = useSelector((state) => state.chat);
  
  // Local States
  const [hcps, setHcps] = useState([]);
  const [hcpLoading, setHcpLoading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  
  const chatEndRef = useRef(null);
  const timerRef = useRef(null);

  // Load HCP list on mount
  useEffect(() => {
    async function loadHcps() {
      try {
        setHcpLoading(true);
        const res = await api.get('/hcp');
        setHcps(res.data || []);
      } catch (err) {
        dispatch(showNotification({ message: 'Error loading doctor profiles', severity: 'error' }));
      } finally {
        setHcpLoading(false);
      }
    }
    loadHcps();
  }, [dispatch]);

  // Scroll to bottom of chat whenever history updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleInputChange = (field) => (e) => {
    dispatch(setFormField({ field, value: e.target.value }));
  };

  const handleFormReset = () => {
    dispatch(resetForm());
    dispatch(clearExtraction());
    dispatch(showNotification({ message: 'Form cleared', severity: 'info' }));
  };

  // Submit the logged interaction
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!form.hcp_id) {
      dispatch(showNotification({ message: 'Please select a Healthcare Professional', severity: 'warning' }));
      return;
    }
    
    dispatch(saveInteractionStart());
    try {
      const payload = {
        hcp_id: parseInt(form.hcp_id, 10),
        date: form.date,
        time: form.time,
        interaction_type: form.interaction_type,
        topics: form.topics,
        summary: form.summary,
        sentiment: form.sentiment,
        materials: form.materials,
        samples: form.samples,
        outcome: form.outcome,
        follow_up: form.follow_up,
        voice_url: form.voice_recording ? 'uploads/recording.wav' : null,
        attachments: form.attachments ? 'uploads/brochure.pdf' : null
      };
      
      await api.post('/interactions', payload);
      dispatch(saveInteractionSuccess());
      dispatch(clearExtraction());
      dispatch(showNotification({ message: 'Interaction logged successfully!', severity: 'success' }));
      navigate('/history');
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Error saving interaction';
      dispatch(saveInteractionFailure(errMsg));
      dispatch(showNotification({ message: errMsg, severity: 'error' }));
    }
  };

  // Send message to AI Chat Assistant
  const handleSendChatMessage = async (customMessage) => {
    const text = customMessage || chatInput;
    if (!text.trim()) return;

    dispatch(addMessage({ role: 'user', content: text }));
    if (!customMessage) setChatInput('');
    dispatch(chatStart());

    try {
      // Build history payload for state graph
      const historyPayload = chatHistory.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await api.post('/chat', {
        message: text,
        hcp_id: form.hcp_id ? parseInt(form.hcp_id, 10) : null,
        chat_history: historyPayload
      });

      dispatch(chatSuccess(res.data));
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Error processing chat message';
      dispatch(chatFailure(errMsg));
      dispatch(showNotification({ message: errMsg, severity: 'error' }));
    }
  };

  // Click on quick suggestion
  const handleSuggestionClick = (msg) => {
    handleSendChatMessage(msg);
  };

  // Trigger autofilling left form with extracted details
  const handleAutofillClick = () => {
    if (!extractedEntities) return;
    
    // Find HCP ID if doctor name was extracted
    let matchedHcpId = '';
    if (extractedEntities.hcp_name) {
      const matchedHcp = hcps.find(h => 
        h.name.toLowerCase().includes(extractedEntities.hcp_name.toLowerCase())
      );
      if (matchedHcp) {
        matchedHcpId = matchedHcp.id.toString();
      }
    }

    const payload = {
      ...extractedEntities,
      hcp_id: matchedHcpId || form.hcp_id
    };

    dispatch(autofillForm(payload));
    dispatch(showNotification({ message: 'Form filled automatically from AI extraction!', severity: 'success' }));
  };

  // Simulated Voice Dictation
  const startRecording = () => {
    setIsRecording(true);
    setRecordingDuration(0);
    timerRef.current = setInterval(() => {
      setRecordingDuration(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = async () => {
    setIsRecording(false);
    clearInterval(timerRef.current);
    
    // Create a dummy audio blob
    const dummyBlob = new Blob(["mock audio data"], { type: "audio/wav" });
    const dummyFile = new FormData();
    dummyFile.append("file", dummyBlob, "recording.wav");
    
    dispatch(showNotification({ message: 'Transcribing dictation...', severity: 'info' }));
    
    try {
      const res = await api.post('/voice', dummyFile, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      const transcript = res.data.transcript;
      dispatch(setFormField({ field: 'voice_recording', value: 'uploads/recording.wav' }));
      setChatInput(transcript);
      dispatch(showNotification({ message: 'Voice transcribed successfully!', severity: 'success' }));
    } catch (err) {
      dispatch(showNotification({ message: 'Dictation transcription failed', severity: 'error' }));
    }
  };

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const suggestions = [
    "I met Dr. John Watson today at St. Jude Hospital. We discussed Lipitor. He liked the efficacy data we shared. He requested pricing details. I need to follow up in two weeks.",
    "Called Dr. Sarah Connor. Talked about Amoxil categories. She had positive feedback regarding packaging. Wants 2 packages next visit."
  ];

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.025em' }}>
          Log Interaction
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Log client meetings using standard CRM entry forms or AI Conversational Assistant
        </Typography>
      </Box>

      <Grid container spacing={3}>
        
        {/* LEFT SIDE: TRADITIONAL FORM */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 4, height: '100%', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight={700}>Traditional Form Logging</Typography>
              {extractedEntities && (
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<SparklesIcon sx={{ color: '#EAB308' }} />}
                  onClick={handleAutofillClick}
                  sx={{ borderRadius: 2, textTransform: 'none', border: '1px solid #2563EB', color: '#2563EB' }}
                >
                  Autofill Extracted
                </Button>
              )}
            </Box>
            <CardContent sx={{ p: 3 }}>
              <form onSubmit={handleFormSubmit}>
                <Grid container spacing={2}>
                  
                  {/* HCP Selector */}
                  <Grid item xs={12}>
                    <TextField
                      select
                      fullWidth
                      label="Healthcare Professional (HCP) *"
                      value={form.hcp_id}
                      onChange={handleInputChange('hcp_id')}
                      required
                    >
                      {hcpLoading ? (
                        <MenuItem disabled><CircularProgress size={20} sx={{ mr: 1 }} /> Loading Doctors...</MenuItem>
                      ) : hcps.length === 0 ? (
                        <MenuItem disabled>No Doctors Available</MenuItem>
                      ) : (
                        hcps.map((hcp) => (
                          <MenuItem key={hcp.id} value={hcp.id.toString()}>
                            {hcp.name} ({hcp.specialization} - {hcp.hospital})
                          </MenuItem>
                        ))
                      )}
                    </TextField>
                  </Grid>

                  {/* Interaction Type & Date */}
                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Interaction Type"
                      value={form.interaction_type}
                      onChange={handleInputChange('interaction_type')}
                    >
                      <MenuItem value="Meeting">In-Person Meeting</MenuItem>
                      <MenuItem value="Phone">Phone Call</MenuItem>
                      <MenuItem value="Email">Email Follow-Up</MenuItem>
                      <MenuItem value="Video">Video Conference</MenuItem>
                      <MenuItem value="Seminar">Scientific Seminar</MenuItem>
                    </TextField>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Meeting Date"
                      value={form.date}
                      onChange={handleInputChange('date')}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  {/* Meeting Time & Sentiment */}
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="time"
                      label="Meeting Time"
                      value={form.time}
                      onChange={handleInputChange('time')}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      label="Sentiment"
                      value={form.sentiment}
                      onChange={handleInputChange('sentiment')}
                    >
                      <MenuItem value="Positive">Positive</MenuItem>
                      <MenuItem value="Neutral">Neutral</MenuItem>
                      <MenuItem value="Negative">Negative</MenuItem>
                    </TextField>
                  </Grid>

                  {/* Topics Discussed */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Topics / Products Discussed"
                      value={form.topics}
                      onChange={handleInputChange('topics')}
                      placeholder="e.g. Lipitor dosage safety details"
                      required
                    />
                  </Grid>

                  {/* Materials Shared & Samples Distributed */}
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Materials Shared"
                      value={form.materials}
                      onChange={handleInputChange('materials')}
                      placeholder="e.g. Clinical Study Brochure"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Samples Distributed"
                      value={form.samples}
                      onChange={handleInputChange('samples')}
                      placeholder="e.g. 5x Sample Kits"
                    />
                  </Grid>

                  {/* Outcome */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      label="Outcome *"
                      value={form.outcome}
                      onChange={handleInputChange('outcome')}
                      placeholder="Doctor was highly interested and asked for product documentation"
                      required
                    />
                  </Grid>

                  {/* Follow-up Actions */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      label="Follow-up Actions"
                      value={form.follow_up}
                      onChange={handleInputChange('follow_up')}
                      placeholder="Email pricing brochure in 2 weeks"
                    />
                  </Grid>

                  {/* Notes / Summary */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Notes / Summary"
                      value={form.summary}
                      onChange={handleInputChange('summary')}
                      placeholder="Enter additional meeting details..."
                    />
                  </Grid>

                  {/* Voice recording indicators */}
                  {form.voice_recording && (
                    <Grid item xs={12}>
                      <Box sx={{ bgcolor: 'rgba(37, 99, 235, 0.05)', p: 1.5, borderRadius: 2.5, display: 'flex', alignItems: 'center', border: '1px solid rgba(37,99,235,0.2)' }}>
                        <AudioIcon sx={{ color: '#2563EB', mr: 1 }} />
                        <Typography variant="body2" color="primary.main" fontWeight={600}>
                          Voice recording attached (Simulated: uploads/recording.wav)
                        </Typography>
                      </Box>
                    </Grid>
                  )}

                  {/* Action buttons */}
                  <Grid item xs={12} sx={{ mt: 2, display: 'flex', gap: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<SaveIcon />}
                      disabled={saveLoading}
                      sx={{ flexGrow: 1, py: 1.2, fontWeight: 700, borderRadius: 2.5, textTransform: 'none' }}
                    >
                      {saveLoading ? <CircularProgress size={20} color="inherit" /> : 'Save Log'}
                    </Button>
                    <Button
                      variant="outlined"
                      color="secondary"
                      startIcon={<ResetIcon />}
                      onClick={handleFormReset}
                      sx={{ py: 1.2, fontWeight: 600, borderRadius: 2.5, textTransform: 'none' }}
                    >
                      Reset
                    </Button>
                  </Grid>

                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>

        {/* RIGHT SIDE: AI CHAT ASSISTANT */}
        <Grid item xs={12} md={6}>
          <Grid container spacing={3}>
            
            {/* CHAT INTERFACE */}
            <Grid item xs={12}>
              <Card sx={{ borderRadius: 4, height: 450, display: 'flex', flexDirection: 'column', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', bgcolor: 'rgba(37, 99, 235, 0.03)' }}>
                  <SparklesIcon sx={{ color: '#2563EB', mr: 1 }} />
                  <Typography variant="subtitle1" fontWeight={700}>AI Conversational Assistant</Typography>
                </Box>
                
                {/* Chat History */}
                <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {chatHistory.map((msg, i) => (
                    <Box
                      key={i}
                      sx={{
                        display: 'flex',
                        justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                      }}
                    >
                      <Box sx={{ display: 'flex', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', gap: 1.5, maxWidth: '80%' }}>
                        <Avatar sx={{ bgcolor: msg.role === 'user' ? 'primary.main' : '#EAB308', width: 32, height: 32, fontSize: 12 }}>
                          {msg.role === 'user' ? 'REP' : 'AI'}
                        </Avatar>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                            bgcolor: msg.role === 'user' ? 'primary.main' : (theme) => theme.palette.mode === 'dark' ? '#334155' : '#F1F5F9',
                            color: msg.role === 'user' ? 'white' : 'inherit'
                          }}
                        >
                          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                            {msg.content}
                          </Typography>
                        </Paper>
                      </Box>
                    </Box>
                  ))}
                  
                  {chatLoading && (
                    <Box sx={{ display: 'flex', gap: 1.5 }}>
                      <Avatar sx={{ bgcolor: '#EAB308', width: 32, height: 32 }}>
                        <CircularProgress size={16} color="inherit" />
                      </Avatar>
                      <Paper elevation={0} sx={{ p: 2, borderRadius: '4px 16px 16px 16px', bgcolor: 'action.hover' }}>
                        <Typography variant="body2" color="text.secondary">AI is analyzing your input...</Typography>
                      </Paper>
                    </Box>
                  )}
                  
                  <div ref={chatEndRef} />
                </Box>

                {/* Chat suggestions templates */}
                {chatHistory.length === 1 && (
                  <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>QUICK TEMPLATES</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {suggestions.map((s, i) => (
                        <Chip
                          key={i}
                          label={s.substring(0, 45) + "..."}
                          onClick={() => handleSuggestionClick(s)}
                          clickable
                          sx={{ fontSize: 11, py: 1.5 }}
                        />
                      ))}
                    </Box>
                  </Box>
                )}

                {/* Input block */}
                <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder={isRecording ? "Listening..." : "Type dictation notes..."}
                    value={chatInput}
                    disabled={isRecording}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') handleSendChatMessage();
                    }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          {isRecording ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 600 }}>
                                {formatDuration(recordingDuration)}
                              </Typography>
                              <IconButton onClick={stopRecording} color="error">
                                <MicOffIcon />
                              </IconButton>
                            </Box>
                          ) : (
                            <Tooltip title="Voice Dictation">
                              <IconButton onClick={startRecording} color="primary">
                                <MicIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </InputAdornment>
                      ),
                    }}
                  />
                  <IconButton
                    color="primary"
                    disabled={chatLoading || !chatInput.trim()}
                    onClick={() => handleSendChatMessage()}
                    sx={{ bgcolor: 'rgba(37,99,235,0.08)', '&:hover': { bgcolor: 'rgba(37,99,235,0.15)' } }}
                  >
                    <SendIcon size="small" />
                  </IconButton>
                </Box>
              </Card>
            </Grid>
            
            {/* AI EXTRACTION PREVIEW PANEL */}
            <Grid item xs={12}>
              <Card sx={{ borderRadius: 4, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'rgba(234, 179, 8, 0.03)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <SparklesIcon sx={{ color: '#EAB308', mr: 1 }} />
                    <Typography variant="subtitle1" fontWeight={700}>AI Extraction Results</Typography>
                  </Box>
                  {extractedEntities && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary">
                        Confidence: {Math.round(confidenceScore * 100)}%
                      </Typography>
                      <Box sx={{ width: 60 }}>
                        <LinearProgress variant="determinate" value={confidenceScore * 100} sx={{ height: 6, borderRadius: 2 }} />
                      </Box>
                    </Box>
                  )}
                </Box>
                <CardContent sx={{ p: 2 }}>
                  {!extractedEntities ? (
                    <Box sx={{ py: 3, textAlign: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Start chatting or dictate your meeting notes. AI will extract parameters and populate details here.
                      </Typography>
                    </Box>
                  ) : (
                    <Grid container spacing={2}>
                      
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" block>EXTRACTED DOCTOR</Typography>
                        <Typography variant="body2" fontWeight={600}>{extractedEntities.hcp_name || 'Not detected'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" block>EXTRACTED DATE</Typography>
                        <Typography variant="body2" fontWeight={600}>{extractedEntities.date || 'Not detected'}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" block>SENTIMENT</Typography>
                        <Chip
                          label={extractedEntities.sentiment || 'Neutral'}
                          size="small"
                          color={extractedEntities.sentiment === 'Positive' ? 'success' : extractedEntities.sentiment === 'Negative' ? 'error' : 'default'}
                          sx={{ mt: 0.5 }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" block>INTERACTION TYPE</Typography>
                        <Typography variant="body2" fontWeight={600}>{extractedEntities.interaction_type || 'Meeting'}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" color="text.secondary" block>PRODUCTS / TOPICS</Typography>
                        <Typography variant="body2" fontWeight={600}>{extractedEntities.topics || 'Not detected'}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" color="text.secondary" block>PROFESSIONAL SUMMARY</Typography>
                        <Typography variant="body2" sx={{ fontStyle: 'italic', bgcolor: 'action.hover', p: 1.5, borderRadius: 2, borderLeft: '3px solid #EAB308', mt: 0.5 }}>
                          {extractedEntities.summary}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" color="text.secondary" block>RECOMMENDED FOLLOW-UP</Typography>
                        <Typography variant="body2" fontWeight={500}>{extractedEntities.follow_up || 'None'}</Typography>
                      </Grid>

                      <Grid item xs={12} sx={{ mt: 1 }}>
                        <Button
                          fullWidth
                          variant="contained"
                          color="warning"
                          startIcon={<CheckCircleIcon />}
                          onClick={handleAutofillClick}
                          sx={{ textTransform: 'none', fontWeight: 700, py: 1.2, borderRadius: 2.5, color: 'white', boxShadow: '0 4px 6px -1px rgba(234, 179, 8, 0.2)' }}
                        >
                          Auto-fill Traditional Form
                        </Button>
                      </Grid>
                    </Grid>
                  )}
                </CardContent>
              </Card>
            </Grid>

          </Grid>
        </Grid>

      </Grid>
    </Box>
  );
}
