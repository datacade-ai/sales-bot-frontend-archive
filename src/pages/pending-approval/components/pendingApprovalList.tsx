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
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material'
import { MdOutlineScheduleSend } from 'react-icons/md'
import { PendingApprovalContext } from 'src/context/PendingApproval/PendingApprovalContext'

import dynamic from 'next/dynamic'

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })
import 'react-quill/dist/quill.snow.css' // Import Quill CSS
const PendingApprovalList = () => {
  const { pendingEmails, loading, error, scheduleEmail, fetchPendingEmails, sendEmailNow } =
    useContext(PendingApprovalContext)

  const [emailData, setEmailData] = useState<{ [key: number]: { subject: string; body: string } }>({})
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedEmailId, setSelectedEmailId] = useState<number | null>(null)

  useEffect(() => {
    fetchPendingEmails()
  }, [])

  useEffect(() => {
    if (pendingEmails.length > 0) {
      const initialData = pendingEmails.reduce((acc, email) => {
        acc[email.id] = {
          subject: email.subject || '',
          body: email.body ? email.body.replace(/\n/g, '<br />') : '' // Convert \n to <br />
        }
        return acc
      }, {} as { [key: number]: { subject: string; body: string } })
      setEmailData(initialData)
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
    if (selectedEmailId !== null) {
      try {
        const email = pendingEmails.find(email => email.id === selectedEmailId)
        if (email) {
          const { subject, body } = emailData[selectedEmailId]
          const formattedBody = body.replace(/<br\s*\/?>/g, '\n') // Convert <br /> back to \n
          await sendEmailNow(
            email.campaign_email_leads[0]?.recipient_employee_email || '',
            formattedBody,
            subject,
            email.id
          )
          console.log(`Email with ID ${selectedEmailId} sent successfully`)
        }
      } catch (err) {
        console.error(`Failed to send email with ID ${selectedEmailId}:`, err)
      } finally {
        setDialogOpen(false)
        setSelectedEmailId(null)
      }
    }
  }

  const handleOpenDialog = (emailId: number) => {
    setSelectedEmailId(emailId)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedEmailId(null)
  }

  const handleInputChange = (emailId: number, field: 'subject' | 'body', value: string) => {
    setEmailData(prevData => ({
      ...prevData,
      [emailId]: {
        ...prevData[emailId],
        [field]: value
      }
    }))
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
                              src={lead?.photoURL || 'default-avatar-url'}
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
                      value={emailData[email.id]?.subject || ''}
                      onChange={e => handleInputChange(email.id, 'subject', e.target.value)}
                      fullWidth
                      margin='normal'
                    />
                    <ReactQuill
                      theme='snow'
                      value={emailData[email.id]?.body || ''}
                      onChange={value => handleInputChange(email.id, 'body', value)}
                      style={{ marginTop: '16px', marginBottom: '16px' }}
                    />
                    <Box display='flex' justifyContent='flex-start' mt={2}>
                      <Button variant='outlined' color='secondary' style={{ marginRight: '8px' }}>
                        Rewrite
                      </Button>
                      <Button variant='contained' color='primary' onClick={() => handleSmartSchedule(email.id)}>
                        Smart Schedule
                        <MdOutlineScheduleSend style={{ marginLeft: '8px', fontSize: '20px' }} />
                      </Button>
                      <Button
                        variant='contained'
                        color='success'
                        style={{ marginLeft: '8px' }}
                        onClick={() => handleOpenDialog(email.id)}
                      >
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
                          src={lead.photoURL || 'default-avatar-url'}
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

      {/* Confirm Send Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        aria-labelledby='confirm-send-dialog-title'
        aria-describedby='confirm-send-dialog-description'
      >
        <DialogTitle id='confirm-send-dialog-title'>{'Confirm Send'}</DialogTitle>
        <DialogContent>
          <DialogContentText id='confirm-send-dialog-description'>
            Are you sure you want to send this email now?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color='secondary'>
            Cancel
          </Button>
          <Button onClick={handleSendNow} color='primary'>
            Confirm Send Now
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default PendingApprovalList
