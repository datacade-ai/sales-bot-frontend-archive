import { Box, Card, Typography, Tab, Tabs, IconButton, Tooltip, Select, MenuItem, FormControl, InputLabel, Button, Chip, Slider, TextField, TextareaAutosize } from '@mui/material';
import { Mail, Linkedin, Copy, Eye, EyeOff, Info, Palette, Languages, UserCircle, RefreshCw, MessageCircle, UserPlus, SendHorizontal, ChevronDown, ChevronUp, Plus, Timer, Smartphone, Type, X, MessageSquare, SlidersHorizontal, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

type EmailContentType = 'primary' | 'followup1' | 'followup2';
type LinkedInContentType = 'connection' | 'inmail' | 'directMessage' | 'followup';
type ContentType = EmailContentType | LinkedInContentType;

interface ContentItem {
  content: string;
  instructions: string;
}

interface EmailContent {
  primary: ContentItem;
  followup1: ContentItem;
  followup2: ContentItem;
}

interface LinkedInContent {
  connection: ContentItem;
  inmail: ContentItem;
  directMessage: ContentItem;
  followup: ContentItem;
}

interface SampleContent {
  email: EmailContent;
  linkedin: LinkedInContent;
}

const SAMPLE_DATA = {
  email: {
    primary: {
      content: `Hi {{first_name}},

IT Directors often deal with inefficiencies from integrating diverse software.

VentureDive helps by crafting software solutions and optimizing systems to make operations smoother.

Careem improves operational efficiencies by using these services to automate processes and scale their services.

Is this solution something your team would prioritize?`,
      instructions: "- Focus on pain points\n- Include social proof\n- End with open question\n- Keep under 100 words"
    },
    followup1: {
      content: `Hi {{first_name}},

Following up on my previous email about operational efficiency solutions.

Would you be open to a 15-minute call this week to discuss how we helped Careem reduce their integration overhead by 40%?

I can share specific examples relevant to your industry.`,
      instructions: "- Reference previous email\n- Include specific metrics\n- Propose clear next step\n- Keep it brief"
    },
    followup2: {
      content: `Hi {{first_name}},

I noticed you viewed our case study on Careem's operational transformation.

I'll be sharing exclusive insights on similar implementations next week. Would you like me to send you early access?

This might help with your team's current integration challenges.`,
      instructions: "- Mention engagement\n- Offer valuable content\n- Maintain urgency\n- Personal touch"
    }
  },
  linkedin: {
    connection: {
      content: `Hi {{first_name}}, I noticed your work in optimizing IT operations at {{company}}. Would love to connect and share insights on reducing integration complexities - something we recently achieved with Careem.`,
      instructions: "- Personalize opening\n- Show relevance\n- Keep under 300 characters\n- Clear value proposition"
    },
    inmail: {
      content: `{{first_name}}, your post about IT integration challenges caught my attention.

We helped Careem reduce their system integration time by 40%. Would you be interested in learning how this could apply to {{company}}?

Happy to share our approach in a quick call.`,
      instructions: "- Reference their content\n- Share specific results\n- Offer clear value\n- Professional tone"
    },
    directMessage: {
      content: `Thanks for connecting, {{first_name}}! 

I noticed {{company}} is expanding its tech stack. We recently helped Careem streamline their integration process, resulting in 40% faster deployments.

Would you be interested in seeing how we did it?`,
      instructions: "- Thank for connecting\n- Show research\n- Include metrics\n- Clear CTA"
    },
    followup: {
      content: `Hi {{first_name}},

Just wanted to ensure you saw my previous message about our work with Careem.

I can share a quick overview of how we achieved those integration efficiency improvements.

Would Tuesday or Wednesday work for a brief call?`,
      instructions: "- Gentle reminder\n- Restate value\n- Specific time proposal\n- Keep it short"
    }
  }
};

const ContentVisualizer = () => {
  const [selectedChannel, setSelectedChannel] = useState<'email' | 'linkedin'>('email');
  const [selectedUseCase, setSelectedUseCase] = useState('introduction');
  const [showInstructions, setShowInstructions] = useState(false);
  const [tone, setTone] = useState('informal');
  const [messageLength, setMessageLength] = useState(50);
  const [customInstructions, setCustomInstructions] = useState<string[]>([]);
  const [newInstruction, setNewInstruction] = useState('');
  const [isEditingInstructions, setIsEditingInstructions] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState<'pain' | 'proof'>('pain');

  const sampleContent = SAMPLE_DATA;

  const renderContentCard = (title: string, content: ContentItem) => (
    <Card sx={{ 
      p: 3,
      bgcolor: '#fff',
      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
      borderRadius: 2,
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, alignItems: 'center' }}>
        <Typography variant="h6" sx={{ color: '#1e293b', fontWeight: 600, fontSize: '0.95rem' }}>
          {title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Copy content">
            <IconButton 
              size="small"
              sx={{ 
                color: '#64748b',
                '&:hover': { color: '#3b82f6', bgcolor: '#eff6ff' }
              }}
            >
              <Copy size={16} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Typography sx={{ 
        color: '#334155', 
        lineHeight: 1.7,
        p: 2,
        bgcolor: '#f8fafc',
        borderRadius: 1,
        border: '1px solid #e2e8f0',
        flexGrow: 1,
        fontSize: '0.9rem'
      }}>
        {content.content}
      </Typography>

      {showInstructions && (
        <Card sx={{ 
          p: 2, 
          mt: 2,
          bgcolor: '#f1f5f9',
          border: '1px solid #e2e8f0',
          boxShadow: 'none'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Info size={14} color="#3b82f6" />
            <Typography variant="subtitle2" sx={{ ml: 1, color: '#1e293b', fontWeight: 600, fontSize: '0.8rem' }}>
              Instructions
            </Typography>
          </Box>
          <Typography 
            component="pre" 
            sx={{ 
              whiteSpace: 'pre-wrap', 
              fontSize: '0.8rem',
              color: '#334155',
              fontFamily: 'inherit',
              m: 0
            }}
          >
            {content.instructions}
          </Typography>
        </Card>
      )}
    </Card>
  );

  const renderInstructionsEditor = () => {
    const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (newInstruction.trim()) {
          setCustomInstructions([...customInstructions, newInstruction.trim()]);
          setNewInstruction('');
        }
      }
    };

    return (
      <Card sx={{ 
        mt: 4, 
        bgcolor: '#f8fafc', 
        border: '1px solid #e2e8f0', 
        boxShadow: 'none',
        borderRadius: 2
      }}>
        {/* Instructions Input */}
        <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0' }}>
          <TextareaAutosize
            placeholder="Add message instructions..."
            value={newInstruction}
            onChange={(e) => setNewInstruction(e.target.value)}
            onKeyDown={handleKeyPress}
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              resize: 'none',
              padding: '8px',
              fontSize: '0.9rem',
              fontFamily: 'inherit',
              backgroundColor: 'transparent',
              color: '#334155'
            }}
            minRows={1}
          />
        </Box>

        {/* Controls Row */}
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center',
          gap: 2,
          p: 2,
          '& > *:last-child': { marginLeft: 'auto' }
        }}>
          {/* Tone Selector with Icon */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center',
            minWidth: '140px'
          }}>
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center',
              gap: 1,
              color: '#64748b',
              cursor: 'pointer',
              '&:hover': { color: '#3b82f6' }
            }}>
              <MessageSquare size={16} />
              <Select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                variant="standard"
                sx={{ 
                  '& .MuiSelect-select': {
                    py: 0,
                    color: '#64748b',
                    fontSize: '0.9rem'
                  },
                  '&:before, &:after': {
                    display: 'none'
                  },
                  '& .MuiSelect-icon': {
                    color: '#64748b'
                  }
                }}
              >
                <MenuItem value="informal">Informal</MenuItem>
                <MenuItem value="formal">Formal</MenuItem>
                <MenuItem value="friendly">Friendly</MenuItem>
                <MenuItem value="professional">Professional</MenuItem>
              </Select>
            </Box>
          </Box>

          {/* Length Slider - Made more compact */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center',
            gap: 1,
            width: '180px'
          }}>
            <SlidersHorizontal size={16} color="#64748b" />
            <Slider
              value={messageLength}
              onChange={(_, value) => setMessageLength(value as number)}
              sx={{ 
                '& .MuiSlider-thumb': {
                  width: 12,
                  height: 12,
                  bgcolor: '#fff',
                  border: '2px solid #3b82f6',
                  '&:hover, &.Mui-focusVisible': {
                    boxShadow: 'none'
                  }
                },
                '& .MuiSlider-track': {
                  bgcolor: '#3b82f6',
                  border: 'none'
                },
                '& .MuiSlider-rail': {
                  bgcolor: '#e2e8f0'
                }
              }}
            />
          </Box>

          {/* Generate Button - Updated styling and moved to end */}
          <Button
            variant="contained"
            startIcon={<Wand2 size={16} />}
            onClick={() => {
              if (newInstruction.trim()) {
                setCustomInstructions([...customInstructions, newInstruction.trim()]);
                setNewInstruction('');
              }
            }}
            sx={{
              bgcolor: '#3b82f6',
              color: '#ffffff',
              boxShadow: 'none',
              textTransform: 'none',
              px: 3,
              '&:hover': {
                bgcolor: '#2563eb',
                boxShadow: 'none'
              }
            }}
          >
            Generate
          </Button>
        </Box>

        {/* Display Current Instructions */}
        {customInstructions.length > 0 && (
          <Box sx={{ 
            p: 2, 
            pt: 0,
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: 1 
          }}>
            {customInstructions.map((instruction, index) => (
              <Chip
                key={index}
                label={instruction}
                onDelete={() => {
                  const newInstructions = customInstructions.filter((_, i) => i !== index);
                  setCustomInstructions(newInstructions);
                }}
                sx={{
                  bgcolor: '#fff',
                  border: '1px solid #e2e8f0',
                  '&:hover': { bgcolor: '#f1f5f9' }
                }}
              />
            ))}
          </Box>
        )}
      </Card>
    );
  };

  const renderRightSidebar = () => (
    <Box sx={{ 
      borderLeft: '1px solid #e2e8f0', 
      p: 2,
      bgcolor: '#fff',
      display: 'flex',
      flexDirection: 'column',
      gap: 3
    }}>
      {/* Channel Section */}
      <Box>
        <Typography variant="subtitle2" sx={{ p: 2, color: '#64748b' }}>
          Channel
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, px: 2 }}>
          <Chip
            label="Email"
            onClick={() => setSelectedChannel('email')}
            sx={{
              bgcolor: selectedChannel === 'email' ? '#eff6ff' : 'transparent',
              color: selectedChannel === 'email' ? '#3b82f6' : '#64748b',
              '&:hover': { bgcolor: '#eff6ff' },
              fontWeight: selectedChannel === 'email' ? 500 : 400
            }}
          />
          <Chip
            label="LinkedIn"
            onClick={() => setSelectedChannel('linkedin')}
            sx={{
              bgcolor: selectedChannel === 'linkedin' ? '#eff6ff' : 'transparent',
              color: selectedChannel === 'linkedin' ? '#3b82f6' : '#64748b',
              '&:hover': { bgcolor: '#eff6ff' },
              fontWeight: selectedChannel === 'linkedin' ? 500 : 400
            }}
          />
        </Box>
      </Box>

      {/* Intent Section - Updated to use chips */}
      <Box>
        <Typography variant="subtitle2" sx={{ p: 2, color: '#64748b' }}>
          Intent
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 2 }}>
          <Chip
            label="Pain Point Focus"
            onClick={() => setSelectedIntent('pain')}
            sx={{
              bgcolor: selectedIntent === 'pain' ? '#eff6ff' : 'transparent',
              color: selectedIntent === 'pain' ? '#3b82f6' : '#64748b',
              border: '1px solid',
              borderColor: selectedIntent === 'pain' ? '#3b82f6' : '#e2e8f0',
              '&:hover': { bgcolor: '#eff6ff' },
              fontWeight: selectedIntent === 'pain' ? 500 : 400,
              width: '100%',
              justifyContent: 'flex-start',
              py: 0.5
            }}
          />
          <Chip
            label="Proof Point Focus"
            onClick={() => setSelectedIntent('proof')}
            sx={{
              bgcolor: selectedIntent === 'proof' ? '#eff6ff' : 'transparent',
              color: selectedIntent === 'proof' ? '#3b82f6' : '#64748b',
              border: '1px solid',
              borderColor: selectedIntent === 'proof' ? '#3b82f6' : '#e2e8f0',
              '&:hover': { bgcolor: '#eff6ff' },
              fontWeight: selectedIntent === 'proof' ? 500 : 400,
              width: '100%',
              justifyContent: 'flex-start',
              py: 0.5
            }}
          />
        </Box>
      </Box>

      {/* Framework Section */}
    </Box>
  );

  return (
    <Box sx={{ 
      display: 'grid', 
      gridTemplateColumns: '280px 1fr 240px',
      minHeight: '100vh',
      bgcolor: '#f8fafc'
    }}>
      {/* Left Sidebar */}
      <Box sx={{ 
        borderRight: '1px solid #e2e8f0', 
        p: 2,
        bgcolor: '#fff'
      }}>
        <Typography variant="h6" sx={{ p: 2, color: '#1e293b', fontWeight: 600 }}>
          Messages
        </Typography>

        <Box sx={{ mt: 2 }}>
          <Button
            fullWidth
            startIcon={<Plus size={18} />}
            sx={{
              justifyContent: 'flex-start',
              textTransform: 'none',
              color: '#3b82f6',
              mb: 2
            }}
          >
            Full sequence
          </Button>

          {/* Message Types */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ px: 2, py: 1, color: '#64748b' }}>
              Introduction
            </Typography>
            <Button
              fullWidth
              startIcon={<Mail size={16} />}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                color: '#1e293b',
                bgcolor: selectedUseCase === 'introduction' ? '#f1f5f9' : 'transparent',
                '&:hover': { bgcolor: '#f1f5f9' }
              }}
            >
              Email • Qualify pain
            </Button>
          </Box>

          {/* Follow-ups */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ px: 2, py: 1, color: '#64748b' }}>
              Follow-up
            </Typography>
            <Button
              fullWidth
              startIcon={<Mail size={16} />}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                color: '#1e293b',
                '&:hover': { bgcolor: '#f1f5f9' }
              }}
            >
              Email • Preempt
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 4 }}>
          <Timer size={16} color="#64748b" />
          <Typography sx={{ color: '#64748b' }}>Reading time 18 sec</Typography>
          <Box sx={{ width: 4, height: 4, bgcolor: '#cbd5e1', borderRadius: '50%' }} />
          <Type size={16} color="#64748b" />
          <Typography sx={{ color: '#64748b' }}>Words 48</Typography>
          <Box sx={{ width: 4, height: 4, bgcolor: '#cbd5e1', borderRadius: '50%' }} />
          <Smartphone size={16} color="#64748b" />
          <Typography sx={{ color: '#64748b' }}>Mobile friendly Yes</Typography>
        </Box>

        <Typography variant="h4" sx={{ color: '#1e293b', fontWeight: 600, mb: 4 }}>
          Movement against PMs
        </Typography>

        <Box sx={{ display: 'grid', gap: 3 }}>
          {renderContentCard('Primary Email', {
            content: sampleContent.email.primary.content,
            instructions: sampleContent.email.primary.instructions
          })}
        </Box>

        {renderInstructionsEditor()}
      </Box>

      {/* Right Sidebar */}
      {renderRightSidebar()}
    </Box>
  );
};

export default ContentVisualizer;
