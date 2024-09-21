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
  MenuItem,
  IconButton,
  TypographyProps,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel
} from '@mui/material'
import { Trash2, CalendarClock, SendHorizonal, Building2, MapPin, X } from 'lucide-react'
import { PendingApprovalContext } from 'src/context/PendingApproval/PendingApprovalContext'
import { PendingEmail, DiscardReason } from 'src/services/pending-approval/pendingApproval.service'
import { EditorState, convertToRaw, ContentState, convertFromHTML } from 'draft-js'
import draftToHtml from 'draftjs-to-html'
import dynamic from 'next/dynamic'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import { motion, AnimatePresence, MotionProps } from 'framer-motion'
import { useTheme } from '@mui/material/styles'
import { useRouter } from 'next/router'
import Link from 'next/link'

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
  const router = useRouter()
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
    setCurrentPage,
    totalRecords,
    discardEmail
  } = useContext(PendingApprovalContext)

  const [emailData, setEmailData] = useState<{
    [key: number]: {
      subject: string
      body: EditorState
      isEdited: boolean
      followups: {
        [key: number]: {
          id: number
          subject: string
          body: EditorState
          isEdited: boolean
        }
      }
    }
  }>({})
  const [dialogOpen, setDialogOpen] = useState(false)
  const [emailIdToSend, setEmailIdToSend] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<number>(0)
  const [discardDialogOpen, setDiscardDialogOpen] = useState<boolean>(false)
  const [leadIdToDiscard, setLeadIdToDiscard] = useState<number | null>(null)
  const [discardReason, setDiscardReason] = useState<DiscardReason | null>(null)
  const theme = useTheme()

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

        initialData[email.id] = {
          subject: email.subject || '',
          body: initialEditorState,
          isEdited: false,
          followups: {}
        }

        email.followups.forEach(followup => {
          initialData[email.id].followups[followup.id] = {
            id: followup.id,
            subject: followup.subject,
            body: EditorState.createWithContent(
              ContentState.createFromBlockArray(convertFromHTML(followup.body).contentBlocks)
            ),
            isEdited: false
          }
        })
      }

      setEmailData(initialData)
    }

    if (pendingEmails.length > 0) {
      initializeEmailData()
    }
  }, [pendingEmails])

  const handleLeadClick = (leadId: number) => {
    router.push(`/leads/leadDetails/${leadId}`)
  }
  const nameVariants = {
    initial: {
      scale: 1,
      color: theme.palette.text.primary
    },
    hover: {
      scale: 1.05,
      color: '#825AC9',
      transition: {
        duration: 0.3,
        ease: 'easeInOut'
      }
    }
  }

  const handleOpenDiscardDialog = (event: React.MouseEvent, leadId: number) => {
    event.stopPropagation() // Prevent triggering the lead click event
    setLeadIdToDiscard(leadId)
    setDiscardDialogOpen(true)
    setDiscardReason(null) // Reset the reason when opening the dialog
  }

  const handleDiscardReasonChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDiscardReason(event.target.value as DiscardReason)
  }

  const handleConfirmDiscard = async () => {
    if (leadIdToDiscard !== null && discardReason !== null) {
      try {
        await discardEmail(leadIdToDiscard, discardReason)
        console.log(`Lead with ID ${leadIdToDiscard} discarded successfully`)
        await fetchPendingEmails(currentPage, 10)
      } catch (error) {
        console.error('Failed to discard lead:', error)
      } finally {
        setDiscardDialogOpen(false)
        setLeadIdToDiscard(null)
        setDiscardReason(null)
      }
    }
  }

  const handleSmartSchedule = async (emailId: number) => {
    try {
      const { subject, body, isEdited, followups } = emailData[emailId]
      const htmlBody = convertDraftToHtml(body)

      const updatedFollowups = Object.entries(followups)
        .filter(([, data]) => data.isEdited)
        .map(([, data]) => ({
          followupId: data.id,
          subject: data.subject,
          body: convertDraftToHtml(data.body)
        }))

      await scheduleEmail(emailId, htmlBody, subject, isEdited, updatedFollowups)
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
        const { subject, body, isEdited, followups } = emailData[emailIdToSend]
        const htmlBody = convertDraftToHtml(body)
        const email = pendingEmails.find(email => email.id === emailIdToSend)
        if (email) {
          const updatedFollowups = Object.entries(followups)
            .filter(([, data]) => data.isEdited)
            .map(([, data]) => ({
              followupId: data.id,
              subject: data.subject,
              body: convertDraftToHtml(data.body)
            }))

          await sendEmailNow(email.lead.email, htmlBody, subject, emailIdToSend, isEdited, updatedFollowups)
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

  const handleInputChange = (
    emailId: number,
    field: 'subject' | 'body',
    value: string | EditorState,
    followupId?: number
  ) => {
    setEmailData(prevData => {
      if (followupId !== undefined) {
        return {
          ...prevData,
          [emailId]: {
            ...prevData[emailId],
            followups: {
              ...prevData[emailId].followups,
              [followupId]: {
                ...prevData[emailId].followups[followupId],
                [field]: value,
                isEdited: true
              }
            }
          }
        }
      } else {
        return {
          ...prevData,
          [emailId]: {
            ...prevData[emailId],
            [field]: value,
            isEdited: true
          }
        }
      }
    })
  }

  const handleEditorChange = (emailId: number, editorState: EditorState, followupId?: number) => {
    setEmailData(prevData => ({
      ...prevData,
      [emailId]: {
        ...prevData[emailId],
        ...(followupId !== undefined
          ? {
              followups: {
                ...prevData[emailId].followups,
                [followupId]: {
                  ...prevData[emailId].followups[followupId],
                  body: editorState,
                  isEdited: true
                }
              }
            }
          : {
              body: editorState,
              isEdited: true
            })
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
    } else if (email.followups[tabIndex - 1]) {
      const followupId = email.followups[tabIndex - 1].id
      return emailData[email.id]?.followups[followupId]?.body || EditorState.createEmpty()
    }
    return EditorState.createEmpty()
  }

  const getSubject = (email: PendingEmail, tabIndex: number) => {
    if (tabIndex === 0) {
      return emailData[email.id]?.subject || ''
    } else if (email.followups[tabIndex - 1]) {
      const followupId = email.followups[tabIndex - 1].id
      return emailData[email.id]?.followups[followupId]?.subject || ''
    }
    return ''
  }

  if (loading) return <Typography>Loading...</Typography>
  if (error) return <Typography>{error}</Typography>

  return (
    <Box p={3} style={{ backgroundColor: '#f5f6f8' }}>
      <Typography variant='h4' gutterBottom>
        Pending Approvals ({totalRecords})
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
                          onChange={e =>
                            handleInputChange(
                              email.id,
                              'subject',
                              e.target.value,
                              activeTab === 0 ? undefined : email.followups[activeTab - 1].id
                            )
                          }
                          fullWidth
                          margin='normal'
                          sx={{ marginBottom: '16px' }}
                        />
                        <ReactDraftWysiwyg
                          editorState={getEditorContent(email, activeTab)}
                          onEditorStateChange={(editorState: EditorState) =>
                            handleEditorChange(
                              email.id,
                              editorState,
                              activeTab === 0 ? undefined : email.followups[activeTab - 1].id
                            )
                          }
                          readOnly={false}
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
                            options: ['textAlign', 'link']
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
                        <Button onClick={() => handleSmartSchedule(email.id)} startIcon={<CalendarClock size={20} />}>
                          Smart Schedule
                        </Button>
                        <Button
                          onClick={() => handleOpenDialog(email.id)}
                          startIcon={<SendHorizonal size={20} />}
                        ></Button>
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
                      background: theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : '#f9f6fd',
                      border: '1px solid #e8deef',
                      marginTop: '35px',
                      height: '550px',
                      display: 'flex',
                      flexDirection: 'column',
                      position: 'relative'
                    }}
                  >
                    <Box display='flex' alignItems='center' mb={2}>
                      <Avatar
                        alt={`${email.lead.firstName} ${email.lead.lastName}`}
                        src={email.lead.photoURL || '/default-avatar.png'}
                        style={{ marginRight: '16px', width: '60px', height: '60px' }}
                      />
                      <Box>
                        <motion.div variants={nameVariants} initial='initial' whileHover='hover'>
                          <Typography
                            variant='subtitle1'
                            onClick={() => handleLeadClick(email.leadId)}
                            style={{ cursor: 'pointer', display: 'inline-block' }}
                          >
                            {`${email.lead.firstName} ${email.lead.lastName}`}
                          </Typography>
                        </motion.div>
                        <Typography variant='body2' gutterBottom>
                          {email.lead.title}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        cursor: 'pointer',
                        '& svg': {
                          transition: 'transform 0.3s, color 0.3s',
                          color: theme.palette.text.secondary
                        },
                        '&:hover svg': {
                          transform: 'rotate(90deg)',
                          color: theme.palette.error.main
                        }
                      }}
                      onClick={event => handleOpenDiscardDialog(event, email.leadId)}
                    >
                      <X size={18} />
                    </Box>
                    <Divider style={{ margin: '16px 0', backgroundColor: '#e8deef' }} />
                    <Box
                      sx={{
                        overflowY: 'auto',
                        flexGrow: 1,
                        paddingRight: '12px', // Reduced padding
                        marginRight: '-12px', // Adjusted margin
                        '&::-webkit-scrollbar': {
                          width: '6px', // Reduced width
                          backgroundColor: 'transparent' // Transparent background
                        },
                        '&::-webkit-scrollbar-track': {
                          backgroundColor:
                            theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          borderRadius: '3px', // Border radius for the track (gutter)
                          margin: '4px 0' // Add some margin to top and bottom
                        },
                        '&::-webkit-scrollbar-thumb': {
                          backgroundColor: theme.palette.primary.main,
                          borderRadius: '3px', // Matching border radius for the thumb
                          '&:hover': {
                            backgroundColor: theme.palette.primary.dark
                          }
                        }
                      }}
                    >
                      <Box sx={{ paddingRight: '8px' }}>
                        {' '}
                        {/* Slightly reduced padding for content */}
                        <Chip
                          icon={<Building2 size={16} />}
                          label={` ${email.recipientCompany.name}`}
                          variant='outlined'
                          color='primary'
                          sx={{ marginBottom: '8px', maxWidth: '100%' }}
                        />
                        <Chip
                          icon={<MapPin size={16} />}
                          label={` ${email.lead.city}, ${email.lead.state}, ${email.lead.country}`}
                          variant='outlined'
                          color='primary'
                          sx={{ marginBottom: '8px', maxWidth: '100%' }}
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
                      </Box>
                    </Box>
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

      <Dialog
        open={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        aria-labelledby='discard-dialog-title'
        aria-describedby='discard-dialog-description'
      >
        <DialogTitle id='discard-dialog-title'>Discard Options</DialogTitle>
        <DialogContent>
          <FormControl component='fieldset'>
            <FormLabel component='legend'>Choose a reason to discard:</FormLabel>
            <RadioGroup
              aria-label='discard-reason'
              name='discard-reason'
              value={discardReason}
              onChange={handleDiscardReasonChange}
            >
              <FormControlLabel value={DiscardReason.INVALID_LEAD} control={<Radio />} label='Invalid Lead' />
              <FormControlLabel value={DiscardReason.INVALID_COMPANY} control={<Radio />} label='Invalid Company' />
              <FormControlLabel
                value={DiscardReason.INVALID_LEAD_AND_COMPANY}
                control={<Radio />}
                label='Invalid Lead and Company'
              />
            </RadioGroup>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDiscardDialogOpen(false)} color='primary'>
            Cancel
          </Button>
          <Button onClick={handleConfirmDiscard} color='error' disabled={!discardReason}>
            Confirm Discard
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default PendingApprovalList
