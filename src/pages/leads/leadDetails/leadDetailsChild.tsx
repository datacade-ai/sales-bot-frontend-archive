import React, { useState, useEffect, useCallback } from 'react'
import {
  Box,
  Typography,
  Avatar,
  Link,
  IconButton,
  Tooltip,
  Divider,
  Card,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Checkbox
} from '@mui/material'
import { styled } from '@mui/material/styles'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineConnector from '@mui/lab/TimelineConnector'
import MuiTimeline, { TimelineProps } from '@mui/lab/Timeline'
import { MdEmail, MdPhone, MdLanguage, MdCalendarToday, MdSend, MdMailOutline } from 'react-icons/md'
import { FaLinkedin } from 'react-icons/fa'
import { IoIosMail } from 'react-icons/io'
import { useRouter } from 'next/router'
import { useLeads } from 'src/context/leads/LeadsContext'
import { LeadResponse, DiscardReason } from 'src/services/leads/leads.service'

// Styled Timeline component
const Timeline = styled(MuiTimeline)<TimelineProps>({
  paddingLeft: 0,
  paddingRight: 0,
  '& .MuiTimelineItem-root': {
    width: '100%',
    '&:before': {
      display: 'none'
    },
    '& .timeline-content-box': {
      transition: 'max-height 0.3s ease-in-out, padding 0.3s ease-in-out, opacity 0.3s ease-in-out',
      maxHeight: 0,
      overflow: 'hidden',
      opacity: 0
    },
    '& .timeline-content-box.expanded': {
      maxHeight: '500px',
      padding: '20px',
      opacity: 1
    }
  }
})

const LeadDetailsChild: React.FC = () => {
  const [lead, setLead] = useState<LeadResponse | null>(null)
  const [expanded, setExpanded] = useState<{ [key: number]: boolean }>({})
  const [hovered, setHovered] = useState<{ [key: number]: boolean }>({})
  const [openDiscardDialog, setOpenDiscardDialog] = useState(false)
  const [discardReason, setDiscardReason] = useState<DiscardReason | null>(null)

  const router = useRouter()
  const { id } = router.query
  const { fetchLeadById, loading, discardLeadById } = useLeads()

  const fetchLead = useCallback(async () => {
    if (id && !loading) {
      const fetchedLead = await fetchLeadById(parseInt(id as string, 10))
      setLead(fetchedLead)
    }
  }, [id, fetchLeadById, loading])

  useEffect(() => {
    if (router.isReady) {
      fetchLead()
    }
  }, [router.isReady])

  if (loading || !lead) {
    return <Typography variant='h6'>Loading...</Typography>
  }

  const handleExpandClick = (index: number) => {
    setExpanded(prevExpanded => ({
      ...prevExpanded,
      [index]: !prevExpanded[index]
    }))
  }

  const handleMouseEnter = (index: number) => {
    setHovered(prevHovered => ({
      ...prevHovered,
      [index]: true
    }))
  }

  const handleMouseLeave = (index: number) => {
    setHovered(prevHovered => ({
      ...prevHovered,
      [index]: false
    }))
  }

  const handleOpenDiscardDialog = () => {
    setOpenDiscardDialog(true)
  }

  const handleCloseDiscardDialog = () => {
    setOpenDiscardDialog(false)
    setDiscardReason(null)
  }

  const handleConfirmDiscard = async () => {
    if (id && discardReason) {
      try {
        await discardLeadById(parseInt(id as string, 10), discardReason)
        // Optionally, you can redirect the user or show a success message
        router.push('/leads') // Redirect to leads list page
      } catch (error) {
        console.error('Error discarding lead:', error)
        // Optionally, show an error message to the user
      }
    }
    handleCloseDiscardDialog()
  }

  const handleDiscardReasonChange = (reason: DiscardReason) => {
    setDiscardReason(reason)
  }

  // Add this type definition
  type CommunicationHistoryItem = {
    createdAt: string;
    organizationLeadId: number;
    channel: string;
    isIncoming: boolean;
  };

  return (
    <Card sx={{ padding: '40px', backgroundColor: '#fff' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar
            src={lead.photoURL || undefined}
            alt={`${lead.firstName} ${lead.lastName}`}
            sx={{ width: 60, height: 60, marginRight: 2 }}
          >
            {lead.firstName.charAt(0)}
            {lead.lastName.charAt(0)}
          </Avatar>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h5' component='h2' sx={{ marginRight: 2 }}>
                {`${lead.firstName} ${lead.lastName}`}
              </Typography>
              <Typography
                variant='body2'
                color='#6F42C1'
                sx={{ backgroundColor: '#F6F3FB', padding: '5px 10px', borderRadius: 2 }}
              >
                {lead.headline || 'Not Engaged'}
              </Typography>
            </Box>
            <Typography variant='body2' color='textSecondary'>
              {lead.title} at {lead.companyName}
            </Typography>
          </Box>
        </Box>
        <Button variant='outlined' color='error' onClick={handleOpenDiscardDialog} sx={{ marginLeft: 2 }}>
          Discard
        </Button>
      </Box>
      <Divider sx={{ margin: '30px' }} />
      <Box sx={{ padding: 3, backgroundColor: '#F6F3FB', borderRadius: 2, marginBottom: '30px' }}>
        <Box sx={{ display: 'flex', gap: 3 }}>
          <Link
            href={`mailto:${lead.email}`}
            sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}
            target='_blank'
            rel='noopener noreferrer'
          >
            <Tooltip title='Email'>
              <IconButton>
                <MdEmail />
              </IconButton>
            </Tooltip>
            {lead.email}
          </Link>
          {lead.phoneNumbers?.map((phone, index) => (
            <Link
              key={index}
              href={`tel:${phone}`}
              sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}
              target='_blank'
              rel='noopener noreferrer'
            >
              <Tooltip title='Phone'>
                <IconButton>
                  <MdPhone />
                </IconButton>
              </Tooltip>
              {phone}
            </Link>
          ))}
          <Link
            href={lead.website}
            sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}
            target='_blank'
            rel='noopener noreferrer'
          >
            <Tooltip title='Website'>
              <IconButton>
                <MdLanguage />
              </IconButton>
            </Tooltip>
            {lead.website}
          </Link>
          <Link
            href={lead.linkedinURL}
            sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}
            target='_blank'
            rel='noopener noreferrer'
          >
            <Tooltip title='LinkedIn'>
              <IconButton>
                <FaLinkedin />
              </IconButton>
            </Tooltip>
            View LinkedIn Profile
          </Link>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 4 }}>
        <Box sx={{ flex: 2 }}>
          {/* Company Details Section */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Typography variant='h6'>Company Details</Typography>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
              {/* Left Side */}
              <Box sx={{ flex: 1 }}>
                <Typography variant='body2'>
                  <strong>Name</strong>
                </Typography>
                <Typography variant='body2'>{lead.companyName}</Typography>
                <Box sx={{ marginTop: 2 }}>
                  <Typography variant='body2'>
                    <strong>LinkedIn</strong>
                  </Typography>
                  <Typography variant='body2'>{lead.recipientCompanyLinkedinURL}</Typography>
                </Box>
              </Box>

              {/* Right Side */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant='body2'>
                    <strong>Website</strong>
                  </Typography>
                  <Typography variant='body2'>{lead.website}</Typography>
                </Box>
                {/* Note: Employee count is not available in the new data structure */}
              </Box>
            </Box>

            {/* Industry - Note: This information is not available in the new data structure */}
          </Box>

          {/* Highlights Section */}
          <Box sx={{ paddingY: 4 }}>
            <Typography variant='h6' sx={{ paddingBottom: '10px' }}>
              Highlights
            </Typography>
            <Grid container spacing={2}>
              {lead.talkingPoints?.map((point, index) => (
                <Grid item xs={12} sm={6} key={index}>
                  <Box sx={{ backgroundColor: '#F6F3FB', padding: 2, borderRadius: 2 }}>
                    <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                      {point.heading}
                    </Typography>
                    <Typography variant='body2'>{point.body}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Experience Section */}
          <Box sx={{ paddingY: 4 }}>
            <Typography variant='h6'>Experience</Typography>
            <Timeline>
              {lead.employmentHistory?.map((job, index) => (
                <TimelineItem key={index}>
                  <TimelineSeparator>
                    <TimelineDot sx={{ color: 'primary' }} />
                    {index < (lead.employmentHistory?.length || 0) - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box>
                        <Typography variant='body1'>{job.title}</Typography>
                        <Typography variant='body2'>{job.organization_name}</Typography>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                          <MdCalendarToday />
                          <Typography variant='body2'>
                            {new Date(job.start_date).toLocaleDateString()} -{' '}
                            {job.end_date ? new Date(job.end_date).toLocaleDateString() : 'Present'}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography variant='h6' sx={{ marginBottom: 2 }}>
            Communication Timeline
          </Typography>

          <Timeline>
            {lead.communicationHistory?.map((communication: CommunicationHistoryItem, index: number) => (
              <TimelineItem
                key={index}
                onMouseEnter={() => handleMouseEnter(index)}
                onMouseLeave={() => handleMouseLeave(index)}
              >
                <TimelineSeparator>
                  <TimelineDot 
                    color={communication.isIncoming ? 'secondary' : 'primary'} 
                    onClick={() => handleExpandClick(index)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <MdSend 
                      style={{
                        transform: communication.isIncoming ? 'rotate(180deg)' : 'none',
                        fontSize: '0.8rem',
                      }}
                    />
                  </TimelineDot>
                  <TimelineConnector />
                </TimelineSeparator>
                <TimelineContent>
                  <Box sx={{ display: 'flex', flexDirection: 'column', marginBottom: 2 }}>
                    <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
                      {communication.isIncoming ? 'Incoming' : 'Outgoing'} {communication.channel}
                    </Typography>
                    <Typography variant='caption' color='textSecondary'>
                      {new Date(communication.createdAt).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box
                    className={`timeline-content-box ${expanded[index] ? 'expanded' : 'collapsed'} ${
                      hovered[index] && !expanded[index] ? 'expanded' : ''
                    }`}
                    sx={{ backgroundColor: '#F6F3FB', borderRadius: 2 }}
                  >
                    <Typography variant='body2'>
                      {communication.isIncoming ? 'Received' : 'Sent'} a message via {communication.channel}.
                    </Typography>
                  </Box>
                </TimelineContent>
              </TimelineItem>
            ))}
          </Timeline>
        </Box>
      </Box>

      <Dialog open={openDiscardDialog} onClose={handleCloseDiscardDialog}>
        <DialogTitle>Discard Options</DialogTitle>
        <DialogContent>
          <FormControlLabel
            control={
              <Checkbox
                checked={discardReason === DiscardReason.INVALID_LEAD}
                onChange={() => handleDiscardReasonChange(DiscardReason.INVALID_LEAD)}
              />
            }
            label='Invalid Lead'
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={discardReason === DiscardReason.INVALID_COMPANY}
                onChange={() => handleDiscardReasonChange(DiscardReason.INVALID_COMPANY)}
              />
            }
            label='Invalid Company'
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={discardReason === DiscardReason.INVALID_LEAD_AND_COMPANY}
                onChange={() => handleDiscardReasonChange(DiscardReason.INVALID_LEAD_AND_COMPANY)}
              />
            }
            label='Invalid Lead and Company'
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDiscardDialog}>Cancel</Button>
          <Button onClick={handleConfirmDiscard} color='error' disabled={!discardReason}>
            Confirm Discard
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

export default LeadDetailsChild