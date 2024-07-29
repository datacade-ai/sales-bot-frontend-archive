import React, { useContext } from 'react'
import { Avatar, Card, CardContent, Typography, Grid, Button, Chip, Box, Paper, Divider } from '@mui/material'
import { MdOutlineScheduleSend } from 'react-icons/md'
import { BiRocket } from 'react-icons/bi'
import { PendingApprovalContext } from 'src/context/PendingApproval/PendingApprovalContext'

const PendingApprovalList = () => {
  const { pendingEmails, loading, error } = useContext(PendingApprovalContext)

  if (loading) return <Typography>Loading...</Typography>
  if (error) return <Typography>{error}</Typography>

  return (
    <Box p={3}>
      <Typography variant='h4' gutterBottom>
        Pending Approvals
      </Typography>
      <Typography variant='h5' gutterBottom>
        {pendingEmails.length}
      </Typography>
      {pendingEmails.map((email, index) => (
        <Card key={index} style={{ marginBottom: 20, padding: '16px' }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={8}>
                <Box display='flex' flexDirection='column' style={{width:'1245px'}}>
                  <Box display='flex' justifyContent='space-between' alignItems='center' >
                    <Box >
                      <Typography variant='h6' gutterBottom>
                        {email.subject}
                      </Typography>
                      <Typography variant='subtitle1' gutterBottom>
                        To:{' '}
                        <Chip
                          avatar={<Avatar src={email.campaign_email_leads[0].recipient_employee_apollo?.photo_url || ''} />}
                          label={email.campaign_email_leads[0].recipient_employee_email}
                          style={{ fontSize: '12px', backgroundColor: '#eae7ed', color: '#515966' }}
                        />
                      </Typography>
                    </Box>
                    <Box display='flex' alignItems='center' marginLeft='auto' paddingLeft='10px'>
                      <Button
                        variant='outlined'
                        style={{
                          backgroundColor: 'white',
                          color: 'black',
                          borderRadius: '40px',
                          height: '50px', // fixed height
                          display: 'flex',
                          alignItems: 'center',
                          marginRight: '16px'
                        }}
                      >
                        <BiRocket style={{ fontSize: '20px', marginRight: '10px', color: '#696CFF' }} />
                        Campaign Name
                      </Button>
                      <Typography style={{ color: '#515966', paddingLeft: '50px' }}>
                        First Interaction
                        <br />
                        {new Date(email.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider style={{ marginBottom: '16px', backgroundColor: '#e8deef' }} />
              </Grid>
              <Grid item xs={12} sm={8}>
                <Typography paragraph>
                  Hi {email.campaign_email_leads[0].recipient_employee_name},
                  <br />
                  I'm [Your Name] from [Your Company]. Are you finding it challenging to boost your sales despite your
                  best efforts?
                  <br />
                  Our innovative sales tool has helped companies like yours increase their sales by 30%. It simplifies
                  your sales processes, provides insightful analytics, and enhances customer interactions.
                  <br />
                  Would you be open to a 15-minute call next week to explore how we can assist you in overcoming your
                  sales challenges? Looking forward to your response.
                  <br />
                  Best regards,
                  <br />
                  [Your Name]
                  <br />
                  [Your Position]
                  <br />
                  [Your Company]
                  <br />
                  [Your Contact Information]
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Paper
                  elevation={3}
                  style={{ padding: '16px', borderRadius: '8px', background: '#f9f6fd', border: '1px solid #e8deef' }}
                >
                  <Box display='flex' alignItems='center' mb={2}>
                    <Avatar
                      alt={email.campaign_email_leads[0].recipient_employee_name}
                      src={email.campaign_email_leads[0].recipient_employee_apollo?.photo_url || ''}
                      style={{ marginRight: '16px', width: '60px', height: '60px' }}
                    />
                    <Box>
                      <Typography variant='h6' gutterBottom>
                        {email.campaign_email_leads[0].recipient_employee_name}
                      </Typography>
                      <Typography variant='subtitle1' gutterBottom>
                        {email.campaign_email_leads[0].recipient_employee_title}
                      </Typography>
                    </Box>
                  </Box>
                  <Divider style={{ margin: '16px 0', backgroundColor: '#e8deef' }} />
                  <Typography variant='body1'>
                    Company: {email.campaign_email_leads[0].recipient_organization}
                  </Typography>
                  <Typography variant='body1'>
                    Location: {email.campaign_email_leads[0].recipient_employee_location}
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

export default PendingApprovalList
