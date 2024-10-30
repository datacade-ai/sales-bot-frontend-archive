// PendingApprovalList.tsx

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
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Pagination,
  ButtonGroup,
  Menu,
  MenuItem,
  IconButton,
  TypographyProps,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Alert,
  Snackbar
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

import NavTabs from './navTabs'

// Dynamically import html-to-draftjs to avoid SSR issues
const htmlToDraft = typeof window === 'object' && require('html-to-draftjs').default

// Utility to convert Draft.js content to HTML
const convertDraftToHtml = (editorState: EditorState): string => {
  const rawContentState = convertToRaw(editorState.getCurrentContent())
  return draftToHtml(rawContentState)
}

// Utility to convert HTML to Draft.js EditorState
const htmlToEditorState = (html: string): EditorState => {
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
  const [discardDialogOpen, setDiscardDialogOpen] = useState<boolean>(false)
  const [leadIdToDiscard, setLeadIdToDiscard] = useState<number | null>(null)
  const [discardReason, setDiscardReason] = useState<DiscardReason | null>(null)
  const theme = useTheme()

  // New state to check if the component is mounted on the client side
  const [isClient, setIsClient] = useState(false)

  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const [alertSeverity, setAlertSeverity] = useState<'error' | 'success'>('error')

  useEffect(() => {
    // This will run only after the component has mounted on the client side
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (isClient) {
      const fetchData = async () => {
        try {
          await fetchPendingEmails(currentPage, 10)
        } catch (err) {
          setAlertMessage('Failed to fetch pending emails')
          setAlertSeverity('error')
          setAlertOpen(true)
        }
      }
      fetchData()
    }
  }, [currentPage, isClient])

  useEffect(() => {
    const initializeEmailData = () => {
      const initialData: typeof emailData = {}

      pendingEmails.forEach(email => {
        const initialEditorState = htmlToEditorState(email.body || '')

        initialData[email.id] = {
          subject: email.subject || '',
          body: initialEditorState,
          isEdited: false,
          followups: {}
        }

        email.followups.forEach(followup => {
          const followupEditorState = htmlToEditorState(followup.body || '')
          initialData[email.id].followups[followup.id] = {
            id: followup.id,
            subject: followup.subject || '',
            body: followupEditorState,
            isEdited: false
          }
        })
      })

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

      const updatedFollowups = Object.values(followups)
        .filter(data => data.isEdited)
        .map(data => ({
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
          const updatedFollowups = Object.values(followups)
            .filter(data => data.isEdited)
            .map(data => ({
              followupId: data.id,
              subject: data.subject,
              body: convertDraftToHtml(data.body)
            }))

          const result = await sendEmailNow(
            email.lead.email,
            htmlBody,
            subject,
            emailIdToSend,
            isEdited,
            updatedFollowups
          )
          if (result.success) {
            console.log(`Email with ID ${emailIdToSend} sent successfully`)
            setAlertMessage('Email sent successfully')
            setAlertSeverity('success')
          } else {
            debugger
            console.error(`Failed to send email with ID ${emailIdToSend}:`, result.error)
            let parsedError = result.error ? JSON.parse(result.error) : 'failed to send email'
            setAlertMessage(parsedError.message || 'Failed to send email')
            setAlertSeverity('error')
          }
          setAlertOpen(true)
          await fetchPendingEmails(currentPage, 10)
        } else {
          console.error(`Email with ID ${emailIdToSend} not found`)
          setAlertMessage(`Email with ID ${emailIdToSend} not found`)
          setAlertSeverity('error')
          setAlertOpen(true)
        }
      } catch (err) {
        console.error(`Failed to send email with ID ${emailIdToSend}:`, err)
        // Extract the error message from the caught error
        const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred while sending the email'
        let parsedError = errorMessage ? JSON.parse(errorMessage) : 'failed to send email'
        setAlertMessage(parsedError.message)
        setAlertSeverity('error')
        setAlertOpen(true)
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

  const handleCloseAlert = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return
    }
    setAlertOpen(false)
  }

  return (
    <Box
      style={{
        backgroundColor:
          // theme.palette.mode === 'dark' ? theme.palette.background.default : theme.palette.background.paper,
          theme.palette.mode === 'dark' ? '#161616' : theme.palette.primary.white,
        borderRadius: '10px'
        // marginTop: '40px'
      }}
    >
      <div
        style={{
          // marginBottom: '25px',
          width: '100%',
          paddingTop: '25px',
          paddingBottom: '25px',
          borderBottom: '1px solid #EEEEEE',
          paddingLeft: '35px'
        }}
      >
        <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600} sx={{}}>
          <span style={{ color: theme.palette.primary.main }}>✨ {totalRecords} ✨</span> emails awaiting your magic
          touch ✉️
        </Typography>
      </div>
      {pendingEmails.length > 0 ? (
        pendingEmails.map((email: PendingEmail) => (
          <Card
            key={email.id}
            style={{
              marginBottom: 20,
              padding: '16px',
              marginTop: '20px',
              // border: '1px solid #e8deef',
              // boxShadow: '0px 4px 12px rgba(0,0,0,0.5)',
              boxShadow: 'none',
              backgroundColor: theme.palette.mode === 'dark' ? '#161616' : theme.palette.primary.white
              // backgroundColor: 'transparent'
            }}
          >
            <CardContent sx={{ border: '1px solid #e8deef' }}>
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
                            backgroundColor: theme.palette.mode === 'dark' ? '#eae7ed' : theme.palette.primary.main,
                            // backgroundColor: 'red',
                            color:
                              theme.palette.mode === 'dark'
                                ? theme.palette.customColors.highlight
                                : theme.palette.primary.white,
                            marginLeft: '10px'
                          }}
                        />
                      </Typography>
                    </Box>
                    <Divider style={{ marginBottom: '16px', backgroundColor: '#e8deef' }} />
                    {/* Use NavTabs component */}
                    <NavTabs
                      email={email}
                      emailData={emailData}
                      handleInputChange={handleInputChange}
                      handleEditorChange={handleEditorChange}
                    />
                    {/* Buttons */}
                    <Box
                      sx={{
                        position: 'sticky',
                        bottom: '16px',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        paddingTop: '16px',
                        backgroundColor:
                          // theme.palette.mode === 'dark'
                          //   ? theme.palette.customColors.darkPaperBg
                          //   : theme.palette.background.paper,
                          theme.palette.mode === 'dark' ? '#161616' : theme.palette.primary.white,
                        zIndex: 1
                      }}
                    >
                      <ButtonGroup variant='contained' aria-label='email actions'>
                        <Button
                          onClick={() => handleSmartSchedule(email.id)}
                          startIcon={<CalendarClock size={20} />}
                          sx={{
                            borderTopLeftRadius: '20px',
                            borderBottomLeftRadius: '20px',
                            borderColor: 'none',
                            background: 'none',
                            bgcolor: theme.palette.primary.main,
                            color: theme.palette.primary.white
                          }}
                        >
                          Smart Schedule
                        </Button>
                        <Button
                          onClick={() => handleOpenDialog(email.id)}
                          startIcon={<SendHorizonal size={20} />}
                          sx={{
                            borderLeft: '1px solid #fff',
                            borderTopRightRadius: '20px',
                            borderBottomRightRadius: '20px',
                            borderColor: 'none',
                            background: 'none',
                            bgcolor: theme.palette.primary.main,
                            color: theme.palette.primary.white
                            // borderLeftColor:
                            //   theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : '#fff'
                          }}
                        ></Button>
                      </ButtonGroup>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  {/* Right-side panel code */}
                  <Paper
                    elevation={3}
                    style={{
                      padding: '16px',
                      borderRadius: '8px',
                      background:
                        theme.palette.mode === 'dark'
                          ? theme.palette.customColors.darkPaperBg
                          : theme.palette.primary.bodyBg,
                      // background: theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : 'red',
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
                        paddingRight: '12px',
                        marginRight: '-12px',
                        '&::-webkit-scrollbar': {
                          width: '6px',
                          backgroundColor: 'transparent'
                        },
                        '&::-webkit-scrollbar-track': {
                          backgroundColor:
                            theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          borderRadius: '3px',
                          margin: '4px 0'
                        },
                        '&::-webkit-scrollbar-thumb': {
                          backgroundColor: theme.palette.primary.main,
                          borderRadius: '3px',
                          '&:hover': {
                            backgroundColor: theme.palette.primary.dark
                          }
                        }
                      }}
                    >
                      <Box sx={{ paddingRight: '8px' }}>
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
        <Typography pl={9} fontSize={20} fontWeight={400} color={'primary.black'}>
          No pending emails available.
        </Typography>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, py: '20px' }}>
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={handlePageChange}
          color='primary'
          siblingCount={1}
          boundaryCount={1}
        />
      </Box>

      {/* Dialog for Confirm Send */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        aria-labelledby='confirm-send-dialog-title'
        aria-describedby='confirm-send-dialog-description'
      >
        <DialogTitle
          id='confirm-send-dialog-title'
          sx={{ backgroundColor: theme.palette.primary.bodyBg, color: 'primary.black' }}
        >
          {'Confirm Send'}
        </DialogTitle>
        <DialogContent sx={{ pt: '0px !important', mt: 0, backgroundColor: theme.palette.primary.bodyBg }}>
          <DialogContentText sx={{ pt: '0px !important' }} id='confirm-send-dialog-description' color='primary.black'>
            {/* <Divider sx={{ my: 2, backgroundColor: 'primary.main' }} /> */}
            <Typography color='primary.black' fontWeight={500}>
              Are you sure you want to send this email now?
            </Typography>
            {/* {emailIdToSend !== null && (
              <div>
                <p>
                  <span style={{ fontWeight: 600, marginRight: '5px' }}>To:</span>{' '}
                  {pendingEmails.find(email => email.id === emailIdToSend)?.lead.email}
                </p>
              </div>
            )} */}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: theme.palette.primary.bodyBg }}>
          <Button
            onClick={() => setDialogOpen(false)}
            sx={{
              bgcolor: theme.palette.primary.main,
              borderRadius: '20px',
              color: theme.palette.primary.white,
              '&:hover': {
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.white
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSendNow}
            color='primary'
            sx={{
              bgcolor: theme.palette.primary.main,
              borderRadius: '20px',
              color: theme.palette.primary.white,
              '&:hover': {
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.white
              }
            }}
          >
            Confirm Send Now
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog for Discard Options */}
      <Dialog
        open={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        aria-labelledby='discard-dialog-title'
        aria-describedby='discard-dialog-description'
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.5)'
        }}
      >
        <DialogTitle id='discard-dialog-title' sx={{ backgroundColor: theme.palette.primary.bodyBg }}>
          Discard Options
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: theme.palette.primary.bodyBg }}>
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
        <DialogActions sx={{ backgroundColor: theme.palette.primary.bodyBg }}>
          <Button
            onClick={() => setDiscardDialogOpen(false)}
            sx={{
              bgcolor: theme.palette.primary.main,
              borderRadius: '20px',
              color: theme.palette.primary.white,
              '&:hover': {
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.white
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDiscard}
            color='error'
            disabled={!discardReason}
            sx={{
              bgcolor: discardReason ? theme.palette.primary.main : theme.palette.primary.white,
              border: discardReason ? `2px solid ${theme.palette.primary.main}` : 'none',
              borderRadius: '20px',
              color: discardReason ? theme.palette.primary.white : theme.palette.primary.main,
              '&:hover': {
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.white
              }
            }}
          >
            Confirm Discard
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={alertOpen} autoHideDuration={6000} onClose={handleCloseAlert}>
        <Alert onClose={handleCloseAlert} severity={alertSeverity} sx={{ width: '100%' }}>
          {alertMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default PendingApprovalList
