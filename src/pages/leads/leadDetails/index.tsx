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
  FormControl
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
import { Grid } from '@mui/material'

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

const LeadDetails: React.FC = () => {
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

  return (
    <Card sx={{ padding: '40px', backgroundColor: '#fff' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar src='/path-to-image/profile.png' alt='John Doe' sx={{ width: 60, height: 60, marginRight: 2 }} />
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h5' component='h2' sx={{ marginRight: 2 }}>
                John Doe
              </Typography>
              <Typography
                variant='body2'
                color='#6F42C1'
                sx={{ backgroundColor: '#F6F3FB', padding: '5px 10px', borderRadius: 2 }}
              >
                Not Engaged
              </Typography>
            </Box>
            <Typography variant='body2' color='textSecondary'>
              Director of Engineering at MedznMore
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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
        </Box>
      </Box>
      <Divider sx={{ margin: '30px' }} />
      <Box sx={{ padding: 3, backgroundColor: '#F6F3FB', borderRadius: 2, marginBottom: '30px' }}>
        <Box sx={{ display: 'flex', gap: 3 }}>
          <Link href='mailto:redacted@example.invalid' sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}>
            <Tooltip title='Email'>
              <IconButton>
                <MdEmail />
              </IconButton>
            </Tooltip>
            redacted@example.invalid
          </Link>
          <Link href='tel:0000000000' sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}>
            <Tooltip title='Phone'>
              <IconButton>
                <MdPhone />
              </IconButton>
            </Tooltip>
            0324-2140055
          </Link>
          <Link href='https://example.invalid' sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}>
            <Tooltip title='Website'>
              <IconButton>
                <MdLanguage />
              </IconButton>
            </Tooltip>
            https://example.invalid
          </Link>
          <Link
            href='https://example.invalid'
            sx={{ display: 'flex', alignItems: 'center', color: '#6F42C1' }}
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
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant='h6'>Company</Typography>
            <Box sx={{ display: 'flex', gap: 10 }}>
              <Box>
                <Typography variant='body2'>
                  <strong>Name</strong>
                </Typography>
                <Typography variant='body2'>Figma Inc</Typography>
              </Box>
              <Box>
                <Typography variant='body2'>
                  <strong>Website</strong>
                </Typography>
                <Typography variant='body2'>Figma.com</Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 10 }}>
              <Box>
                <Typography variant='body2'>
                  <strong>Linkedin</strong>
                </Typography>
                <Typography variant='body2'>Figma.com</Typography>
              </Box>
              <Box>
                <Typography variant='body2'>
                  <strong>Employee Count</strong>
                </Typography>
                <Typography variant='body2'>1000-10,000</Typography>
              </Box>
            </Box>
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
                  <Typography variant='body2'>
                    Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ backgroundColor: '#F6F3FB', padding: 2, borderRadius: 2 }}>
                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                    Talking point title here
                  </Typography>
                  <Typography variant='body2'>
                    Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ backgroundColor: '#F6F3FB', padding: 2, borderRadius: 2 }}>
                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                    Talking point title here
                  </Typography>
                  <Typography variant='body2'>
                    Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ backgroundColor: '#F6F3FB', padding: 2, borderRadius: 2 }}>
                  <Typography variant='body2' sx={{ fontWeight: 'bold' }}>
                    Talking point title here
                  </Typography>
                  <Typography variant='body2'>
                    Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* Experience Section */}
          <Box sx={{ paddingY: 4 }}>
            <Typography variant='h6'>Experience</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar src='/path-to-image/company-logo.png' sx={{ width: 48, height: 48 }} />
                <Box>
                  <Typography sx={{ fontSize: '16px' }}>Senior Product Manager</Typography>
                  <Typography variant='body2'>Figma.com</Typography>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                    <MdCalendarToday />
                    <Typography variant='body2'>Mar 2024 - Present • 5 Months</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                    <MdLocationOn />
                    <Typography variant='body2'>Karachi, Sindh • Pakistan</Typography>
                  </Box>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar src='/path-to-image/company-logo.png' sx={{ width: 48, height: 48 }} />
                <Box>
                  <Typography sx={{ fontSize: '16px' }}>Product Manager</Typography>
                  <Typography variant='body2'>Figma.com</Typography>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                    <MdCalendarToday />
                    <Typography variant='body2'>9 Months</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                    <MdLocationOn />
                    <Typography variant='body2'>Karachi, Sindh • Pakistan</Typography>
                  </Box>
                </Box>
              </Box>

              <Box sx={{ marginTop: 4 }}>
                <Typography variant='body2'>Figma.com</Typography>
                <Timeline>
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineDot color='primary' />
                      <TimelineConnector />
                    </TimelineSeparator>
                    <TimelineContent>
                      <Typography sx={{ fontSize: '16px' }}>Senior Product Manager</Typography>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                        <MdCalendarToday />
                        <Typography variant='body2'>Mar 2024 - Present • 5 Months</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                        <MdLocationOn />
                        <Typography variant='body2'>Karachi, Sindh • Pakistan</Typography>
                      </Box>
                    </TimelineContent>
                  </TimelineItem>
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineDot color='primary' />
                      <TimelineConnector />
                    </TimelineSeparator>
                    <TimelineContent>
                      <Typography sx={{ fontSize: '16px' }}>Product Manager</Typography>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                        <MdCalendarToday />
                        <Typography variant='body2'>Mar 2024 - Present • 5 Months</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'textSecondary' }}>
                        <MdLocationOn />
                        <Typography variant='body2'>Karachi, Sindh • Pakistan</Typography>
                      </Box>
                    </TimelineContent>
                  </TimelineItem>
                </Timeline>
              </Box>
            </Box>
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography variant='h6' sx={{ marginBottom: 2 }}>
            Timeline
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
            <FormControl variant='outlined' sx={{ minWidth: 200, marginRight: 2 }}>
              <Select defaultValue='Campaign Name'>
                <MenuItem value='Campaign Name'>Campaign Name</MenuItem>
                {/* Add more menu items as needed */}
              </Select>
            </FormControl>
            <Typography variant='body2' color='textSecondary'>
              Created at: 14/02/2024
            </Typography>
          </Box>
          <Timeline>
            {[
              {
                title: 'Outgoing Email',
                date: '12 July 2024 9:00 PM',
                content: `
                  Hi [Recipient's Name],<br />
                  <br />
                  I'm [Your Name] from [Your Company]. Are you finding it challenging to boost your sales despite your best efforts?<br />
                  <br />
                  Our innovative sales tool has helped companies like yours increase their sales by 30%. It simplifies your sales processes, provides insightful analytics, and enhances customer interactions.<br />
                  <br />
                  Would you be open to a 15-minute call next week to explore how we can assist you in overcoming your sales challenges?<br />
                  <br />
                  Looking forward to your response.<br />
                  <br />
                  Best regards,<br />
                  [Your Name]<br />
                  [Your Position]<br />
                  [Your Company]<br />
                  [Your Contact Information]
                `,
                email: 'REDACTED'
              },
              {
                title: 'Incoming Email',
                date: '12 July 2024 9:00 PM',
                content: `
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce ut ligula volutpat, dictum nisi ut, volutpat dui. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.
                `,
                email: 'REDACTED'
              },
              {
                title: 'Outgoing Email',
                date: '12 July 2024 9:00 PM',
                content: `
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce ut ligula volutpat, dictum nisi ut, volutpat dui. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.
                `,
                email: 'REDACTED'
              }
            ].map((item, index) => (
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
                      {item.title}
                    </Typography>
                    <Typography variant='caption' color='textSecondary'>
                      {item.date}
                    </Typography>
                  </Box>
                  <Box
                    className={`timeline-content-box ${expanded[index] ? 'expanded' : 'collapsed'} ${
                      hovered[index] && !expanded[index] ? 'expanded' : ''
                    }`}
                    sx={{ backgroundColor: '#F6F3FB', borderRadius: 2 }}
                  >
                    <Typography variant='body2' dangerouslySetInnerHTML={{ __html: item.content }} />
                    <Box sx={{ display: 'flex', alignItems: 'center', marginTop: 2 }}>
                      <Avatar src='/path-to-image/mail-avatar.png' sx={{ width: 24, height: 24, marginRight: 1 }} />
                      <Typography variant='body2'>{item.email}</Typography>
                    </Box>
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

export default LeadDetails
