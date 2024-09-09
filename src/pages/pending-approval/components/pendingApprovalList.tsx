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
  Pagination,
  Tabs,
  Tab,
  ButtonGroup,
  Menu,
  MenuItem
} from '@mui/material'
import { SendHorizontal } from 'lucide-react'
import { PendingApprovalContext } from 'src/context/PendingApproval/PendingApprovalContext'
import { PendingEmail } from 'src/services/pending-approval/pendingApproval.service'
import { EditorState, convertToRaw, ContentState, convertFromHTML } from 'draft-js'
import draftToHtml from 'draftjs-to-html'
import dynamic from 'next/dynamic'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import { motion, AnimatePresence } from 'framer-motion'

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
  const {
    pendingEmails,
    loading,
    error,
    scheduleEmail,
    fetchPendingEmails,
    sendEmailNow,
    updateEmailContent,
    totalPages,
    currentPage,
    setCurrentPage
  } = useContext(PendingApprovalContext)

  const [emailData, setEmailData] = useState<{
    [key: number]: {
      subject: string
      body: EditorState
      followups: EditorState[]
      isEdited: boolean
    }
  }>({})
  const [dialogOpen, setDialogOpen] = useState(false)
  const [emailIdToSend, setEmailIdToSend] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<number>(0)

  useEffect(() => {
    const fetchData = async () => {
      await fetchPendingEmails(currentPage, 10)
    }
    fetchData()
  }, [currentPage])

  useEffect(() => {
    const initializeEmailData = async () => {
      const initialData: typeof emailData = {}

      for (const email of pendingEmails) {
        const initialEditorState = await htmlToEditorState(email.body || '')
        const followupEditorStates = await Promise.all(
          email.followups.map(followup => htmlToEditorState(followup.body || ''))
        )

        initialData[email.id] = {
          subject: email.subject || '',
          body: initialEditorState,
          followups: followupEditorStates,
          isEdited: false
        }
      }

      setEmailData(initialData)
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
      await fetchPendingEmails(currentPage, 10)
    } catch (err) {
      console.error(`Failed to schedule email with ID ${emailId}:`, err)
    }
  }

  const handleOpenDialog = (emailId: number) => {
    setEmailIdToSend(emailId)
    setDialogOpen(true)
  }

  const handleSendNow = async () => {
    if (emailIdToSend !== null) {
      try {
        const { subject, body, isEdited } = emailData[emailIdToSend]
        const htmlBody = convertDraftToHtml(body)
        const email = pendingEmails.find(email => email.id === emailIdToSend)
        if (email) {
          await sendEmailNow(email.lead.email, htmlBody, subject, emailIdToSend, isEdited)
          console.log(`Email with ID ${emailIdToSend} sent successfully`)
          await fetchPendingEmails(currentPage, 10)
        } else {
          console.error(`Email with ID ${emailIdToSend} not found`)
        }
      } catch (err) {
        console.error(`Failed to send email with ID ${emailIdToSend}:`, err)
      } finally {
        setDialogOpen(false)
        setEmailIdToSend(null)
      }
    }
  }

  const handleInputChange = (emailId: number, field: 'subject' | 'body', value: string | EditorState) => {
    setEmailData(prevData => ({
      ...prevData,
      [emailId]: {
        ...prevData[emailId],
        [field]: value,
        isEdited: true
      }
    }))
  }

  const handleEditorChange = (emailId: number, tabIndex: number, editorState: EditorState) => {
    setEmailData(prevData => ({
      ...prevData,
      [emailId]: {
        ...prevData[emailId],
        ...(tabIndex === 0
          ? { body: editorState }
          : { followups: prevData[emailId].followups.map((f, i) => (i === tabIndex - 1 ? editorState : f)) }),
        isEdited: true
      }
    }))
  }

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value)
  }

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  const getEditorContent = (email: PendingEmail, tabIndex: number) => {
    if (tabIndex === 0) {
      return emailData[email.id]?.body || EditorState.createEmpty()
    } else if (emailData[email.id]?.followups[tabIndex - 1]) {
      return emailData[email.id].followups[tabIndex - 1]
    }
    return EditorState.createEmpty()
  }

  const getSubject = (email: PendingEmail, tabIndex: number) => {
    if (tabIndex === 0) {
      return emailData[email.id]?.subject || ''
    } else if (email.followups[tabIndex - 1]) {
      return email.followups[tabIndex - 1].subject
    }
    return ''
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
                    <Tabs value={activeTab} onChange={handleTabChange} aria-label='email tabs'>
                      <Tab label='Initial Message' />
                      <Tab label='Follow-up 1' />
                      <Tab label='Follow-up 2' />
                    </Tabs>
                    <AnimatePresence mode='wait'>
                      <motion.div
                        key={`${email.id}-${activeTab}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.2 }}
                      >
                        <TextField
                          variant='outlined'
                          label='Subject'
                          value={getSubject(email, activeTab)}
                          onChange={e => handleInputChange(email.id, 'subject', e.target.value)}
                          fullWidth
                          margin='normal'
                          sx={{ marginBottom: '16px' }}
                          disabled={activeTab !== 0}
                        />
                        <ReactDraftWysiwyg
                          editorState={getEditorContent(email, activeTab)}
                          onEditorStateChange={(editorState: EditorState) =>
                            handleEditorChange(email.id, activeTab, editorState)
                          }
                          toolbarClassName='toolbarClassName'
                          wrapperClassName='wrapperClassName'
                          editorClassName='editorClassName'
                          editorStyle={{
                            border: '1px solid #ccc',
                            borderRadius: '8px',
                            padding: '16px',
                            minHeight: '200px',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            transition: 'box-shadow 0.3s ease-in-out'
                          }}
                          onFocus={() => {
                            const editorElement = document.querySelector('.editorClassName') as HTMLElement
                            if (editorElement) {
                              editorElement.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)'
                            }
                          }}
                          onBlur={() => {
                            const editorElement = document.querySelector('.editorClassName') as HTMLElement
                            if (editorElement) {
                              editorElement.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)'
                            }
                          }}
                          toolbar={{
                            options: [
                              'inline',
                              'blockType',
                              'list',
                              'textAlign',
                              'link',
                              'embedded',
                              'emoji',
                              'image',
                              'remove',
                              'history'
                            ]
                          }}
                        />
                      </motion.div>
                    </AnimatePresence>
                    {/* Move buttons outside of tab content */}
                    <Box
                      sx={{
                        position: 'sticky',
                        bottom: '16px',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        paddingTop: '16px',
                        backgroundColor: '#ffffff',
                        zIndex: 1
                      }}
                    >
                      <ButtonGroup variant='contained' aria-label='email actions'>
                        <Button onClick={() => handleSmartSchedule(email.id)}>Smart Schedule</Button>
                        <Button onClick={() => handleOpenDialog(email.id)}>Send Now</Button>
                      </ButtonGroup>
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
                      marginTop: '35px',
                      height: '550px'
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

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={handlePageChange}
          color='primary'
          siblingCount={1}
          boundaryCount={1}
        />
      </Box>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        aria-labelledby='confirm-send-dialog-title'
        aria-describedby='confirm-send-dialog-description'
      >
        <DialogTitle id='confirm-send-dialog-title'>{'Confirm Send'}</DialogTitle>
        <DialogContent>
          <DialogContentText id='confirm-send-dialog-description'>
            Are you sure you want to send this email now?
            {emailIdToSend !== null && (
              <div>
                <p>ID: {emailIdToSend}</p>
                <p>Subject: {emailData[emailIdToSend]?.subject}</p>
                <p>To: {pendingEmails.find(email => email.id === emailIdToSend)?.lead.email}</p>
              </div>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} color='secondary'>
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
