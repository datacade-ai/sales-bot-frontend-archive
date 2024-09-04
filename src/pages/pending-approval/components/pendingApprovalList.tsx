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
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Pagination
} from '@mui/material'
import { MdOutlineScheduleSend } from 'react-icons/md'
import { PendingApprovalContext } from 'src/context/PendingApproval/PendingApprovalContext'
import { PendingEmail } from 'src/services/pending-approval/pendingApproval.service'
import { EditorState, convertToRaw, ContentState } from 'draft-js'
import draftToHtml from 'draftjs-to-html'
import dynamic from 'next/dynamic'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'

// Dynamically import the React Draft Wysiwyg editor to avoid SSR issues
const ReactDraftWysiwyg = dynamic(() => import('react-draft-wysiwyg').then(mod => mod.Editor), {
  ssr: false
})

// Utility to convert Draft.js content to HTML
const convertDraftToHtml = (editorState: EditorState): string => {
  const rawContentState = convertToRaw(editorState.getCurrentContent())
  return draftToHtml(rawContentState)
}

// Utility to convert HTML to Draft.js EditorState (conditionally import `html-to-draftjs`)
const htmlToEditorState = async (html: string): Promise<EditorState> => {
  if (typeof window === 'undefined') {
    return EditorState.createEmpty()
  }

  const { default: htmlToDraft } = await import('html-to-draftjs')
  const contentBlock = htmlToDraft(html)

  if (contentBlock) {
    const contentState = ContentState.createFromBlockArray(contentBlock.contentBlocks)
    return EditorState.createWithContent(contentState)
  }

  return EditorState.createEmpty()
}

const PendingApprovalList: React.FC = () => {
  const { pendingEmails, loading, error, scheduleEmail, fetchPendingEmails, sendEmailNow, updateEmailContent } =
    useContext(PendingApprovalContext)

  const [emailData, setEmailData] = useState<{
    [key: number]: { subject: string; body: EditorState; isEdited: boolean }
  }>({})
  const [initialEmailData, setInitialEmailData] = useState<{ [key: number]: { subject: string; body: string } }>({})
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedEmailId, setSelectedEmailId] = useState<number | null>(null)

  // Pagination state
  const [page, setPage] = useState(1)
  const recordsOnPage = 10 // Default number of records per page

  useEffect(() => {
    const fetchData = async () => {
      await fetchPendingEmails(page, recordsOnPage)

      // If no emails are fetched and page is greater than 1, move back to the previous page
      if (pendingEmails.length === 0 && page > 1) {
        setPage(prevPage => prevPage - 1)
      }
    }

    fetchData()
  }, [page])

  useEffect(() => {
    const initializeEmailData = async () => {
      const initialData: typeof emailData = {}
      const initialDataWithoutIsEdited: typeof initialEmailData = {}

      for (const email of pendingEmails) {
        const editorState = await htmlToEditorState(email.body || '')
        initialData[email.id] = {
          subject: email.subject || '',
          body: editorState,
          isEdited: false
        }
        initialDataWithoutIsEdited[email.id] = {
          subject: email.subject || '',
          body: email.body || ''
        }
      }

      setEmailData(initialData)
      setInitialEmailData(initialDataWithoutIsEdited)
    }

    if (pendingEmails.length > 0) {
      initializeEmailData()
    }
  }, [pendingEmails])

  const handleSmartSchedule = async (emailId: number) => {
    try {
      const { subject, body, isEdited } = emailData[emailId]
      const htmlBody = convertDraftToHtml(body)
      await scheduleEmail(emailId, htmlBody, subject, isEdited)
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
          const htmlBody = convertDraftToHtml(body)
          await sendEmailNow(email.lead.email, htmlBody, subject, email.id)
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

  const handleInputChange = (emailId: number, field: 'subject', value: string) => {
    setEmailData(prevData => ({
      ...prevData,
      [emailId]: {
        ...prevData[emailId],
        [field]: value,
        isEdited: value !== initialEmailData[emailId][field]
      }
    }))
  }

  const handleEditorChange = (emailId: number, editorState: EditorState) => {
    const html = convertDraftToHtml(editorState)
    setEmailData(prevData => ({
      ...prevData,
      [emailId]: {
        ...prevData[emailId],
        body: editorState,
        isEdited: html !== initialEmailData[emailId].body
      }
    }))
  }

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value)
  }

  if (loading) return <Typography>Loading...</Typography>
  if (error) return <Typography>{error}</Typography>

  return (
    <Box p={3} style={{ backgroundColor: '#f5f6f8' }}>
      <Typography variant='h4' gutterBottom>
        Pending Approvals ({pendingEmails.length})
      </Typography>
      {pendingEmails.length > 0 ? (
        pendingEmails.map((email: PendingEmail) => (
          <Card key={email.id} style={{ marginBottom: 20, padding: '16px', boxShadow: '0px 4px 12px rgba(0,0,0,0.1)' }}>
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
                              src={email.lead.photoURL || '/default-avatar.png'}
                              alt={`${email.lead.firstName} ${email.lead.lastName}`}
                            />
                          }
                          label={email.lead.email}
                          style={{
                            fontSize: '12px',
                            backgroundColor: '#eae7ed',
                            color: '#515966',
                            marginLeft: '10px'
                          }}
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
                      sx={{ marginBottom: '16px' }}
                    />
                    {emailData[email.id]?.body && (
                      <ReactDraftWysiwyg
                        editorState={emailData[email.id].body}
                        onEditorStateChange={(editorState: EditorState) => handleEditorChange(email.id, editorState)}
                        toolbarClassName='toolbarClassName'
                        wrapperClassName='wrapperClassName'
                        editorClassName='editorClassName'
                      />
                    )}
                    <Box display='flex' justifyContent='flex-start' mt={2}>
                      <Button
                        variant='contained'
                        color='primary'
                        onClick={() => handleSmartSchedule(email.id)}
                        sx={{ marginRight: '8px' }}
                      >
                        Smart Schedule
                        <MdOutlineScheduleSend style={{ marginLeft: '8px', fontSize: '20px' }} />
                      </Button>
                      <Button variant='contained' color='success' onClick={() => handleOpenDialog(email.id)}>
                        Send Now
                      </Button>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={4}>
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
                        alt={`${email.lead.firstName} ${email.lead.lastName}`}
                        src={email.lead.photoURL || '/default-avatar.png'}
                        style={{ marginRight: '16px', width: '60px', height: '60px' }}
                      />
                      <Box>
                        <Typography variant='h6' gutterBottom>
                          {`${email.lead.firstName} ${email.lead.lastName}`}
                        </Typography>
                        <Typography variant='subtitle1' gutterBottom>
                          {email.lead.title}
                        </Typography>
                      </Box>
                    </Box>
                    <Divider style={{ margin: '16px 0', backgroundColor: '#e8deef' }} />
                    <Chip
                      label={`Company: ${email.recipientCompany.name}`}
                      variant='outlined'
                      sx={{ marginBottom: '8px', fontWeight: 'bold' }}
                    />
                    <Chip
                      label={`Location: ${email.lead.city}, ${email.lead.state}, ${email.lead.country}`}
                      variant='outlined'
                      sx={{ marginBottom: '8px', fontWeight: 'bold' }}
                    />
                    {email.talkingPoints && email.talkingPoints.length > 0 && (
                      <>
                        <Typography variant='h6' gutterBottom>
                          Talking Points
                        </Typography>
                        <List>
                          {email.talkingPoints.map((point, index) => (
                            <ListItem key={index} disablePadding>
                              <ListItemText
                                primary={point.heading}
                                secondary={point.body}
                                primaryTypographyProps={{ variant: 'subtitle2', color: 'primary' }}
                                secondaryTypographyProps={{ variant: 'body2' }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </>
                    )}
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        ))
      ) : (
        <Typography>No pending emails available.</Typography>
      )}

      {/* Pagination is always visible */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
        <Pagination
          count={20} // Assuming 10 pages for demonstration, adjust as needed
          siblingCount={2}
          boundaryCount={2}
          page={page}
          onChange={handlePageChange}
          color='primary'
        />
      </Box>

      {/* Dialog for Send Confirmation */}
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
