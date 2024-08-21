import React, { useState } from 'react'
import {
  Box,
  Typography,
  Avatar,
  Button,
  Link,
  IconButton,
  Tooltip,
  Divider,
  Card,
  MenuItem,
  Select,
  FormControl,
  Grid
} from '@mui/material'
import { styled } from '@mui/material/styles'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineConnector from '@mui/lab/TimelineConnector'
import MuiTimeline, { TimelineProps } from '@mui/lab/Timeline'
import { MdEmail, MdPhone, MdLanguage, MdLocationOn, MdCalendarToday } from 'react-icons/md'
import { FaLinkedin } from 'react-icons/fa'
import { BiRocket } from 'react-icons/bi'
import { IoIosMail } from 'react-icons/io'
import { useRouter } from 'next/router'
import { useLeads } from 'src/context/leads/LeadsContext'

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
  const [expanded, setExpanded] = useState<{ [key: number]: boolean }>({
    0: false,
    1: false,
    2: false
  })
  const [hovered, setHovered] = useState<{ [key: number]: boolean }>({
    0: false,
    1: false,
    2: false
  })

  const router = useRouter()
  const { leads } = useLeads()
  const { id } = router.query

  // Find the lead data based on the ID from the URL
  const lead = leads?.find(lead => lead.id === Number(id))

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

  if (!lead) {
    return <Typography variant='h6'>Loading...</Typography>
  }

  return (
    <Card sx={{ padding: '40px', backgroundColor: '#fff' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar
            src={lead.lead.photoURL || '/path-to-image/profile.png'}
            alt={lead.lead.firstName}
            sx={{ width: 60, height: 60, marginRight: 2 }}
          />
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h5' component='h2' sx={{ marginRight: 2 }}>
                {`${lead.lead.firstName} ${lead.lead.lastName}`}
              </Typography>
              <Typography
                variant='body2'
                color='#6F42C1'
                sx={{ backgroundColor: '#F6F3FB', padding: '5px 10px', borderRadius: 2 }}
              >
                {lead.lead.headline || 'Not Engaged'}
              </Typography>
            </Box>
            <Typography variant='body2' color='textSecondary'>
              {lead.lead.title} at {lead.recipientCompany.companyName}
            </Typography>
          </Box>
        </Box>
        {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button
            variant='outlined'
            style={{
              backgroundColor: 'white',
              color: 'black',
              borderRadius: '40px',
              height: '50px',
              display: 'flex',
              alignItems: 'center',
              marginRight: '16px'
            }}
          >
            <BiRocket style={{ fontSize: '20px', marginRight: '10px', color: '#825AC9' }} />
            Campaign Name
          </Button>
          <Typography sx={{ display: 'flex', alignItems: 'center' }}>+2 More</Typography>
        </Box> */}
      </Box>
      <Divider sx={{ margin: '30px' }} />
      <Box sx={{ padding: 3, backgroundColor: '#F6F3FB', borderRadius: 2, marginBottom: '30px' }}>
        <Box sx={{ display: 'flex', gap: 3 }}>
          <Link href={`mailto:${lead.lead.email}`} sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}>
            <Tooltip title='Email'>
              <IconButton>
                <MdEmail />
              </IconButton>
            </Tooltip>
            {lead.lead.email}
          </Link>
          {lead.lead.phoneNumbers?.map((phone, index) => (
            <Link key={index} href={`tel:${phone}`} sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}>
              <Tooltip title='Phone'>
                <IconButton>
                  <MdPhone />
                </IconButton>
              </Tooltip>
              {phone}
            </Link>
          ))}
          <Link href={lead.recipientCompany.website} sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}>
            <Tooltip title='Website'>
              <IconButton>
                <MdLanguage />
              </IconButton>
            </Tooltip>
            {lead.recipientCompany.website}
          </Link>
          <Link href={lead.lead.linkedinURL} sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}>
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
                <Typography variant='body2'>{lead.recipientCompany.companyName}</Typography>
                <Box sx={{ marginTop: 2 }}>
                  <Typography variant='body2'>
                    <strong>LinkedIn</strong>
                  </Typography>
                  <Typography variant='body2'>{lead.recipientCompany.linkedinURL}</Typography>
                </Box>
              </Box>

              {/* Right Side */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant='body2'>
                    <strong>Website</strong>
                  </Typography>
                  <Typography variant='body2'>{lead.recipientCompany.website}</Typography>
                </Box>
                <Box>
                  <Typography variant='body2'>
                    <strong>Employee Count</strong>
                  </Typography>
                  <Typography variant='body2'>1000-10,000</Typography>
                </Box>
              </Box>
            </Box>

            {/* Industry */}
            <Box>
              <Typography variant='body2'>
                <strong>Industry</strong>
              </Typography>
              <Typography variant='body2'>Software & Technology</Typography>
            </Box>
          </Box>

          {/* Highlights Section */}
          <Box sx={{ paddingY: 4 }}>
            <Typography variant='h6' sx={{ paddingBottom: '10px' }}>
              Highlights
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ backgroundColor: '#F6F3FB', padding: 2, borderRadius: 2 }}>
                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                    Talking point title here
                  </Typography>
                  <Typography variant='body2'>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ backgroundColor: '#F6F3FB', padding: 2, borderRadius: 2 }}>
                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                    Talking point title here
                  </Typography>
                  <Typography variant='body2'>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ backgroundColor: '#F6F3FB', padding: 2, borderRadius: 2 }}>
                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                    Talking point title here
                  </Typography>
                  <Typography variant='body2'>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ backgroundColor: '#F6F3FB', padding: 2, borderRadius: 2 }}>
                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                    Talking point title here
                  </Typography>
                  <Typography variant='body2'>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</Typography>
                </Box>
              </Grid>
              {/* Add more highlight items as needed */}
            </Grid>
          </Box>

          {/* Experience Section */}
          <Box sx={{ paddingY: 4 }}>
            <Typography variant='h6'>Experience</Typography>
            <Timeline>
              {lead.lead.leadEmploymentHistory.history.map((job, index) => (
                <TimelineItem key={index}>
                  <TimelineSeparator>
                    <TimelineDot sx={{ color: 'Primary' }} />
                    {index < lead.lead.leadEmploymentHistory.history.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {/* <Avatar
                        src={
                          job.organization_id && lead.recipientCompany.logoURL
                            ? lead.recipientCompany.logoURL
                            : '/path-to-image/company-logo.png'
                        }
                        sx={{ width: 48, height: 48 }}
                      /> */}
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
                        {/* <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                          <MdLocationOn />
                          <Typography variant='body2'>Location</Typography>
                        </Box> */}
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
            Timeline
          </Typography>

          <Timeline>
            {/* Timeline items from email history or other data */}
            {lead.lead.leadEmploymentHistory.history.map((job, index) => (
              <TimelineItem
                key={index}
                onMouseEnter={() => handleMouseEnter(index)}
                onMouseLeave={() => handleMouseLeave(index)}
              >
                <TimelineSeparator>
                  <TimelineDot color='primary' onClick={() => handleExpandClick(index)}>
                    <IoIosMail />
                  </TimelineDot>
                  <TimelineConnector />
                </TimelineSeparator>
                <TimelineContent>
                  <Box sx={{ display: 'flex', flexDirection: 'column', marginBottom: 2 }}>
                    <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
                      {job.title}
                    </Typography>
                    <Typography variant='caption' color='textSecondary'>
                      {new Date(job.start_date).toLocaleDateString()} - {job.end_date || 'Present'}
                    </Typography>
                  </Box>
                  <Box
                    className={`timeline-content-box ${expanded[index] ? 'expanded' : 'collapsed'} ${
                      hovered[index] && !expanded[index] ? 'expanded' : ''
                    }`}
                    sx={{ backgroundColor: '#F6F3FB', borderRadius: 2 }}
                  >
                    <Typography variant='body2'>
                      Worked as {job.title} at {job.organization_name}.
                    </Typography>
                  </Box>
                </TimelineContent>
              </TimelineItem>
            ))}
          </Timeline>
        </Box>
      </Box>
    </Card>
  )
}

export default LeadDetailsChild
