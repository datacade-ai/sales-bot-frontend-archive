import React from 'react'
import { Avatar, Card, CardContent, Typography, Grid, Button, Chip, Box, Paper, Divider } from '@mui/material'
import { MdOutlineScheduleSend } from 'react-icons/md'
import { BiRocket } from 'react-icons/bi'
import { fontSize } from '@mui/system'

const PendingApprovals = () => {
  const staticData = [
    {
      subject: 'Random subject written here',
      recipientEmail: 'redacted@example.invalid',
      senderName: '[Your Name]',
      senderPosition: '[Your Position]',
      senderCompany: '[Your Company]',
      senderContact: '[Your Contact Information]',
      recipientName: 'John Doe',
      recipientPosition: 'Director of Engineering at MedznMore',
      talkingPoints: [
        {
          title: 'Talking point 1',
          description: 'Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit'
        },
        {
          title: 'Talkin point 2',
          description: 'Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit'
        },
        {
          title: 'Talkin point 3',
          description: 'Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit'
        }
      ],
      companySize: '1000-10,000',
      industry: 'Software & Technology',
      interactionDate: '15 July, 2025',
      interactionType: 'First Interaction'
    },
    {
      subject: 'Random subject written here',
      recipientEmail: 'redacted@example.invalid',
      senderName: '[Your Name]',
      senderPosition: '[Your Position]',
      senderCompany: '[Your Company]',
      senderContact: '[Your Contact Information]',
      recipientName: 'John Doe',
      recipientPosition: 'Director of Engineering at MedznMore',
      talkingPoints: [
        {
          title: 'Talking point 1',
          description: 'Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit'
        },
        {
          title: 'Talkin point 2',
          description: 'Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit'
        },
        {
          title: 'Talkin point 3',
          description: 'Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit'
        }
      ],
      companySize: '1000-10,000',
      industry: 'Software & Technology',
      interactionDate: '15 July, 2025',
      interactionType: 'First Interaction'
    }
  ]

  return (
    <Box p={3}>
      <Typography variant='h4' gutterBottom>
        Pending Approvals
      </Typography>
      <Typography variant='h5' gutterBottom>
        {staticData.length}
      </Typography>
      {staticData.map((data, index) => (
        <Card key={index} style={{ marginBottom: 20, padding: '16px' }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={8}>
                <Box display='flex' justifyContent='space-between' alignItems='center'>
                  <Box>
                    <Typography variant='h6' gutterBottom>
                      {data.subject}
                    </Typography>
                    <Typography variant='subtitle1' gutterBottom>
                      To:{' '}
                      <Chip
                        label={data.recipientEmail}
                        style={{ fontSize: '12px', backgroundColor: '#eae7ed', color: '#515966' }}
                      />
                    </Typography>
                  </Box>
                  <Button
                    variant='outlined'
                    style={{
                      backgroundColor: 'white',
                      color: 'black',
                      borderRadius: '40px'
                    }}
                  >
                    <BiRocket style={{ fontSize: '20px', marginRight: '10px', color: '#696CFF' }} />
                    Campaign Name
                  </Button>
                  <Box display='flex' alignItems='center' marginTop='8px'>
                    <Typography style={{ marginRight: '8px', color: '#515966' }}>
                      First Interaction
                      <br />
                      {/* <Event style={{ marginRight: '4px', fontSize: '16px', verticalAlign: 'middle' }} /> */}
                      15 July, 2025
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider style={{ marginBottom: '16px', backgroundColor: '#e8deef' }} />
              </Grid>
              <Grid item xs={12} sm={8}>
                <Typography paragraph>
                  Hi {data.recipientName},
                  <br />
                  I'm {data.senderName} from {data.senderCompany}. Are you finding it challenging to boost your sales
                  despite your best efforts?
                  <br />
                  Our innovative sales tool has helped companies like yours increase their sales by 30%. It simplifies
                  your sales processes, provides insightful analytics, and enhances customer interactions.
                  <br />
                  Would you be open to a 15-minute call next week to explore how we can assist you in overcoming your
                  sales challenges? Looking forward to your response.
                  <br />
                  Best regards,
                  <br />
                  {data.senderName}
                  <br />
                  {data.senderPosition}
                  <br />
                  {data.senderCompany}
                  <br />
                  {data.senderContact}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Paper
                  elevation={3}
                  style={{ padding: '16px', borderRadius: '8px', background: '#f9f6fd', border: '1px solid #e8deef' }}
                >
                  <Box display='flex' alignItems='center' mb={2}>
                    <Avatar
                      alt={data.recipientName}
                      src='/path/to/avatar.jpg'
                      style={{ marginRight: '16px', width: '60px', height: '60px' }}
                    />
                    <Box>
                      <Typography variant='h6' gutterBottom>
                        {data.recipientName}
                      </Typography>
                      <Typography variant='subtitle1' gutterBottom>
                        {data.recipientPosition}
                      </Typography>
                    </Box>
                  </Box>
                  <Divider style={{ margin: '16px 0', backgroundColor: '#e8deef' }} />
                  {data.talkingPoints.map((point, idx) => (
                    <Box key={idx} mb={2}>
                      <Typography variant='subtitle1' gutterBottom>
                        {point.title}
                      </Typography>
                      <Typography variant='body2'>{point.description}</Typography>
                    </Box>
                  ))}
                  <Typography variant='body1' gutterBottom>
                    Company Size:
                    <br></br>
                    <Chip
                      label={data.companySize}
                      style={{ margin: '8px 0', fontSize: '12px', backgroundColor: '#eae7ed', color: '#515966' }}
                    />
                  </Typography>
                  <Typography variant='body1' gutterBottom>
                    Industry: <br></br>
                    <Chip
                      label={data.industry}
                      style={{ margin: '8px 0', fontSize: '12px', backgroundColor: '#eae7ed', color: '#515966' }}
                    />
                  </Typography>

                  <Typography variant='body1'>
                    First Interaction :<br></br>
                    <Chip
                      label={data.interactionDate}
                      style={{ margin: '8px 0', fontSize: '12px', backgroundColor: '#eae7ed', color: '#515966' }}
                    />
                  </Typography>
                </Paper>
                <Box mt={2} style={{ paddingTop: '10px' }}>
                  <Button variant='outlined' color='secondary' style={{ marginRight: '115px' }}>
                    Rewrite
                  </Button>
                  <Button variant='contained' color='primary'>
                    Smart Schedule
                    <MdOutlineScheduleSend style={{ marginLeft: '8px', fontSize: '20px' }} />
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ))}
    </Box>
  )
}

export default PendingApprovals
