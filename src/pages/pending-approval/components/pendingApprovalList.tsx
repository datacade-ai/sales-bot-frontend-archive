import React, { useContext, useEffect, useState } from 'react'
import {
  Avatar,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Chip,
  Box,
  Paper,
  Divider,
  TextField
} from '@mui/material'
import { MdOutlineScheduleSend } from 'react-icons/md'
import { PendingApprovalContext } from 'src/context/PendingApproval/PendingApprovalContext'

const PendingApprovalList = () => {
  const { pendingEmails, loading, error, scheduleEmail, fetchPendingEmails, sendEmailNow } =
    useContext(PendingApprovalContext)

  const [editingEmailId, setEditingEmailId] = useState<number | null>(null)
  const [emailSubject, setEmailSubject] = useState<string>('')
  const [emailBody, setEmailBody] = useState<string>('')

  useEffect(() => {
    fetchPendingEmails()
  }, [])

  useEffect(() => {
    if (pendingEmails.length > 0) {
      const firstEmail = pendingEmails[0]
      setEditingEmailId(firstEmail.id)
      setEmailSubject(firstEmail.subject || '')
      setEmailBody(firstEmail.body || '')
    }
  }, [pendingEmails])

  const handleSmartSchedule = async (emailId: number) => {
    try {
      await scheduleEmail(emailId)
      console.log(`Email with ID ${emailId} scheduled successfully`)
    } catch (err) {
      console.error(`Failed to schedule email with ID ${emailId}:`, err)
    }
  }

  const handleSendNow = async () => {
    if (editingEmailId === null) return

    try {
      const email = pendingEmails.find(email => email.id === editingEmailId)
      if (email) {
        await sendEmailNow(
          email.campaign_email_leads[0]?.recipient_employee_email || '',
          emailBody,
          emailSubject,
          email.id // Assuming this is the correct argument; adjust if needed
        )
        console.log(`Email with ID ${editingEmailId} sent successfully`)
      }
    } catch (err) {
      console.error(`Failed to send email with ID ${editingEmailId}:`, err)
    }
  }

  if (loading) return <Typography>Loading...</Typography>
  if (error) return <Typography>{error}</Typography>
  if (!pendingEmails.length) return <Typography>No pending emails found.</Typography>

  return (
    <Box p={3}>
      <Typography variant='h4' gutterBottom>
        Pending Approvals
      </Typography>
      <Typography variant='h5' gutterBottom>
        {pendingEmails.length}
      </Typography>
      {pendingEmails.map(email => {
        const lead = email.campaign_email_leads[0]
        const recipientEmployeeApollo = lead?.recipient_employee_apollo
        return (
          <Card key={email.id} style={{ marginBottom: 20, padding: '16px' }}>
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={8}>
                  <Box display='flex' flexDirection='column'>
                    <Box display='flex' justifyContent='space-between' alignItems='center'>
                      <Typography variant='subtitle1' gutterBottom>
                        To:
                        <Chip
                          avatar={
                            <Avatar
                              src={recipientEmployeeApollo?.photo_url || 'default-avatar-url'}
                              alt={lead?.recipient_employee_name || 'No Image'}
                            />
                          }
                          label={lead?.recipient_employee_email || 'No Email'}
                          style={{ fontSize: '12px', backgroundColor: '#eae7ed', color: '#515966', marginLeft: '10px' }}
                        />
                      </Typography>
                    </Box>
                    <Divider style={{ marginBottom: '16px', backgroundColor: '#e8deef' }} />
                    <TextField
                      variant='outlined'
                      label='Subject'
                      value={emailSubject}
                      onChange={e => setEmailSubject(e.target.value)}
                      fullWidth
                      margin='normal'
                    />
                    <TextField
                      variant='outlined'
                      label='Body'
                      value={emailBody}
                      onChange={e => setEmailBody(e.target.value)}
                      multiline
                      rows={4}
                      fullWidth
                      margin='normal'
                    />
                    <Box display='flex' justifyContent='flex-start' mt={2}>
                      <Button variant='outlined' color='secondary' style={{ marginRight: '8px' }}>
                        Rewrite
                      </Button>
                      <Button variant='contained' color='primary' onClick={() => handleSmartSchedule(email.id)}>
                        Smart Schedule
                        <MdOutlineScheduleSend style={{ marginLeft: '8px', fontSize: '20px' }} />
                      </Button>
                      <Button variant='contained' color='success' style={{ marginLeft: '8px' }} onClick={handleSendNow}>
                        Send Now
                      </Button>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={4}>
                  {lead && (
                    <Paper
                      elevation={3}
                      style={{
                        padding: '16px',
                        borderRadius: '8px',
                        background: '#f9f6fd',
                        border: '1px solid #e8deef',
                        marginTop: '35px'
                      }}
                    >
                      <Box display='flex' alignItems='center' mb={2}>
                        <Avatar
                          alt={lead.recipient_employee_name || 'No Name'}
                          src={recipientEmployeeApollo?.photo_url || 'default-avatar-url'}
                          style={{ marginRight: '16px', width: '60px', height: '60px' }}
                        />
                        <Box>
                          <Typography variant='h6' gutterBottom>
                            {lead.recipient_employee_name || 'No Name'}
                          </Typography>
                          <Typography variant='subtitle1' gutterBottom>
                            {lead.recipient_employee_title || 'No Title'}
                          </Typography>
                        </Box>
                      </Box>
                      <Divider style={{ margin: '16px 0', backgroundColor: '#e8deef' }} />
                      <Typography variant='body1'>Company: {lead.recipient_organization || 'No Company'}</Typography>
                      <Typography variant='body1'>
                        Location: {lead.recipient_employee_location || 'No Location'}
                      </Typography>
                    </Paper>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )
      })}
    </Box>
  )
}

export default PendingApprovalList
