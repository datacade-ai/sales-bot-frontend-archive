// PendingApprovalList.tsx

import React, { useContext, useEffect, useState } from 'react'
import {
  Avatar,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Pagination,
  ButtonGroup,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Alert,
  Snackbar,
  Menu,
  MenuItem,
  CircularProgress,
  Divider
} from '@mui/material'
import { CalendarClock, SendHorizonal, Trash2, ListFilter, RotateCw } from 'lucide-react'
import { PendingApprovalContext } from 'src/context/PendingApproval/PendingApprovalContext'
import { PendingEmail, DiscardReason, regenerateEmail } from 'src/services/pending-approval/pendingApproval.service'
import { EditorState, convertToRaw, ContentState } from 'draft-js'
import draftToHtml from 'draftjs-to-html'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import { useTheme } from '@mui/material/styles'
import { useRouter } from 'next/router'

import NavTabs from './navTabs'
import LeadInfoDrawer from 'src/sharedComponents/leadInfoDrawer'
import { getCampaignDropdownOptions } from 'src/services/pending-approval/pendingApproval.service'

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

interface CampaignDropdownItem {
  parentId: number
  name: string
}

// Add a utility function for delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const PendingApprovalList: React.FC = () => {
  const router = useRouter()
  const {
    pendingEmails,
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

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<any>(null)

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [campaigns, setCampaigns] = useState<CampaignDropdownItem[]>([])
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignDropdownItem | null>(null)

  // Add loading state for campaign filter changes
  const [isFilterLoading, setIsFilterLoading] = useState(false)

  // Add new state for tracking send button loading
  const [isSending, setIsSending] = useState(false)

  // Add new state for regeneration loading
  const [isRegenerating, setIsRegenerating] = useState<number | null>(null) // Stores the ID of email being regenerated

  useEffect(() => {
    // This will run only after the component has mounted on the client side
    setIsClient(true)
  }, [selectedLead])

  useEffect(() => {
    if (isClient) {
      const fetchData = async () => {
        try {
          await fetchPendingEmails(
            currentPage,
            10,
            selectedCampaign?.parentId // Pass the selected campaign ID if it exists
          )
        } catch (err) {
          setAlertMessage('Failed to fetch pending emails')
          setAlertSeverity('error')
          setAlertOpen(true)
        }
      }
      fetchData()
    }
  }, [currentPage, isClient, selectedCampaign]) // Add selectedCampaign to dependencies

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

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const campaignOptions = await getCampaignDropdownOptions()
        setCampaigns(campaignOptions)
      } catch (error) {
        console.error('Error fetching campaigns:', error)
        setAlertMessage('Failed to fetch campaign options')
        setAlertSeverity('error')
        setAlertOpen(true)
      }
    }

    fetchCampaigns()
  }, []) // Empty dependency array means this runs once on mount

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
      setIsSending(true) // Set loading state when starting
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
        setIsSending(false) // Reset loading state when done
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
    setCurrentPage(value, selectedCampaign?.parentId)
  }

  const handleCloseAlert = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return
    }
    setAlertOpen(false)
  }

  const handleAvatarClick = (event: React.MouseEvent, lead: any) => {
    event.stopPropagation()
    setSelectedLead(lead)
    setDrawerOpen(true)
  }

  const handleFilterClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleFilterClose = () => {
    setAnchorEl(null)
  }

  const handleCampaignSelect = async (campaign: CampaignDropdownItem) => {
    setIsFilterLoading(true)
    setSelectedCampaign(campaign)
    try {
      // Add minimum delay of 500ms for smoother UX
      await Promise.all([setCurrentPage(1, campaign.parentId), delay(500)])
    } finally {
      setIsFilterLoading(false)
    }
    handleFilterClose()
  }

  const handleAllCampaignsSelect = async () => {
    setIsFilterLoading(true)
    setSelectedCampaign(null)
    try {
      // Add minimum delay of 500ms for smoother UX
      await Promise.all([setCurrentPage(1), delay(500)])
    } finally {
      setIsFilterLoading(false)
    }
    handleFilterClose()
  }

  // Add the handler function
  const handleRegenerate = async (email: PendingEmail) => {
    setIsRegenerating(email.id)
    try {
      const result = await regenerateEmail(email.campaignId, email.leadId)
      if (result.success) {
        setAlertMessage('Email regeneration complete')
        setAlertSeverity('success')
        // Refresh the emails list to show the regenerated content
        await fetchPendingEmails(currentPage, 10, selectedCampaign?.parentId)
      } else {
        setAlertMessage('Failed to regenerate email')
        setAlertSeverity('error')
      }
    } catch (error) {
      console.error('Error regenerating email:', error)
      setAlertMessage('Failed to request email regeneration')
      setAlertSeverity('error')
    } finally {
      setIsRegenerating(null)
      setAlertOpen(true)
    }
  }
  console.log('Pending Emails', pendingEmails)
  return (
    <Box sx={{ position: 'relative' }}>
      {/* Add loading overlay with fade transition */}
      {isFilterLoading && (
        <Box
          sx={{
            position: 'absolute',
            top: 500,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.7)',
            zIndex: 1000,
            transition: 'opacity 0.3s ease-in-out',
            opacity: isFilterLoading ? 1 : 0
          }}
        >
          <CircularProgress />
        </Box>
      )}
      <div
        style={{
          width: '100%',
          paddingTop: '25px',
          paddingBottom: '25px',
          borderBottom: '1px solid #EEEEEE',
          paddingLeft: '35px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600}>
          <span
            style={{
              backgroundColor: theme.palette.primary.lightPink,
              color: theme.palette.primary.dark,
              paddingLeft: '10px',
              paddingRight: '10px',
              paddingTop: '5px',
              paddingBottom: '5px',
              borderRadius: '50px',
              fontSize: '28px',
              fontWeight: 500
            }}
          >
            {totalRecords}
          </span>{' '}
          emails awaiting your magic touch ✉️
        </Typography>

        <Box sx={{ pr: 4 }}>
          <Button
            onClick={handleFilterClick}
            startIcon={isFilterLoading ? <CircularProgress size={20} /> : <ListFilter size={20} />}
            disabled={isFilterLoading}
            sx={{
              background: 'none',
              backgroundColor: theme.palette.primary.white,
              color: theme.palette.primary.black,
              borderRadius: '50px',
              border: '1px solid #D0D5DD',
              padding: '10px 20px',
              boxShadow: 'none',
              '&:hover': {
                '&:after': {
                  animation: 'none'
                },
                transform: 'scale(1.01)',
                color: theme.palette.primary.black,
                backgroundColor: theme.palette.primary.white
                // borderColor: theme.palette.primary.main
              }
            }}
          >
            {selectedCampaign ? selectedCampaign.name || `Campaign ${selectedCampaign.parentId}` : 'All Campaigns'}
          </Button>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleFilterClose}
          sx={{
            '.MuiPaper-root.MuiMenu-paper': { border: 'NONE', width: '230px' }
          }}
          PaperProps={{
            sx: {
              mt: 1,
              maxHeight: 300,
              width: '200px',

              '& .MuiMenuItem-root': {
                // px: 2,
                // py: 1,
                // mx: 1,
                // borderRadius: 5,
                '&:hover': {
                  backgroundColor: 'primary.lighter'
                }
              }
            }
          }}
        >
          <MenuItem
            sx={{
              borderBottom: '1px solid #D0D5DD',
              borderRadius: 0,

              pb: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              '&:hover': { backgroundColor: 'transparent', cursor: 'default' }
            }}
          >
            <Typography variant='subtitle2' color='primary.black' fontSize={'16px'}>
              Campaign Filters
            </Typography>
          </MenuItem>
          <MenuItem onClick={handleAllCampaignsSelect} selected={selectedCampaign === null} disabled={isFilterLoading}>
            All Campaigns
          </MenuItem>
          {campaigns
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(campaign => (
              <MenuItem
                key={campaign.parentId}
                onClick={() => handleCampaignSelect(campaign)}
                selected={selectedCampaign?.parentId === campaign.parentId}
                disabled={isFilterLoading}
              >
                {campaign.name || `Campaign ${campaign.parentId}`}
              </MenuItem>
            ))}
        </Menu>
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
            <CardContent sx={{ border: '1px solid #D0D5DD', borderRadius: '10px', padding: '0px' }}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Box display='flex' flexDirection='column'>
                    <Box
                      display='flex'
                      alignItems='center'
                      gap={2}
                      pl={5}
                      pt={3}
                      pb={2}
                      onClick={e => handleAvatarClick(e, email)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <Avatar
                        sx={{
                          width: 45,
                          height: 45
                        }}
                        src={email.lead.photoURL || '/default-avatar.png'}
                        alt={`${email.lead.firstName} ${email.lead.lastName}`}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                        <Typography variant='subtitle1' color='primary.black' fontWeight={600}>
                          {email.lead.firstName} {email.lead.lastName}{' '}
                        </Typography>
                        <Typography variant='subtitle1'>{email.lead.email}</Typography>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                        <Typography
                          mr={5}
                          color='primary.black'
                          fontWeight={600}
                          sx={{
                            // border: '1px solid #D0D5DD',
                            borderRadius: '50px',
                            padding: '5px 10px'
                          }}
                        >
                          <span style={{ fontSize: '14px', marginRight: '5px', color: '#808080' }}>Campaign:</span>
                          {email.campaignName}
                        </Typography>
                      </div>
                    </Box>
                    {/* <Divider style={{ marginBottom: '16px', backgroundColor: '#e8deef', width: '100%' }} /> */}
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
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        px: 5
                      }}
                    >
                      {/* Left side button */}
                      <ButtonGroup variant='contained' aria-label='regenerate action'>
                        <Button
                          sx={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            background: 'none',
                            backgroundColor: theme.palette.primary.white,
                            color: theme.palette.primary.black,
                            borderRadius: '50px',
                            border: '1px solid #D0D5DD !important',
                            boxShadow: 'none',
                            px: 5,
                            cursor: 'pointer',
                            '& svg': {
                              transition: 'transform 0.3s, color 0.3s',
                              color: theme.palette.primary.black
                            },
                            '&:hover svg': {
                              color: theme.palette.error.main
                            },
                            // borderColor: '#D0D5DD',
                            '&:hover': {
                              background: 'none !important',
                              backgroundColor: `${theme.palette.primary.white} !important`,
                              border: 'none'
                            }
                          }}
                          onClick={event => handleOpenDiscardDialog(event, email.leadId)}
                        >
                          <Trash2 size={22} />
                        </Button>
                        <Button
                          onClick={() => handleRegenerate(email)}
                          startIcon={
                            isRegenerating === email.id ? (
                              <CircularProgress size={20} color='inherit' />
                            ) : (
                              <RotateCw size={20} />
                            )
                          }
                          disabled={isRegenerating !== null}
                          sx={{
                            background: 'none',
                            backgroundColor: theme.palette.primary.white,
                            color: theme.palette.primary.black,
                            borderRadius: '50px',
                            border: '1px solid #D0D5DD',
                            boxShadow: 'none',
                            '&:hover': {
                              backgroundImage: 'none !important',
                              bgcolor: `${theme.palette.primary.main} !important`,
                              color: theme.palette.primary.white
                            },
                            '&:disabled': {
                              backgroundColor: theme.palette.primary.white,
                              color: 'rgba(0, 0, 0, 0.26)'
                            }
                          }}
                        >
                          {isRegenerating === email.id ? 'Rewriting...' : 'Rewrite'}
                        </Button>
                      </ButtonGroup>

                      {/* Right side buttons */}
                      <ButtonGroup variant='contained' aria-label='email actions'>
                        <Button
                          onClick={() => handleSmartSchedule(email.id)}
                          startIcon={<CalendarClock size={20} />}
                          sx={{
                            background: 'none',
                            backgroundColor: theme.palette.primary.white,
                            color: theme.palette.primary.black,
                            borderRadius: '50px',
                            border: '1px solid #D0D5DD !important',
                            boxShadow: 'none',
                            '&:hover': {
                              backgroundImage: 'none !important',
                              bgcolor: `${theme.palette.primary.main} !important`,
                              color: theme.palette.primary.white
                            }
                          }}
                        >
                          Smart Schedule
                        </Button>
                        <Button
                          onClick={() => handleOpenDialog(email.id)}
                          startIcon={<SendHorizonal size={20} />}
                          sx={{
                            background: 'none',
                            backgroundColor: theme.palette.primary.white,
                            color: theme.palette.primary.black,
                            borderRadius: '50px',
                            border: '1px solid #D0D5DD',
                            boxShadow: 'none',
                            '&:hover': {
                              backgroundImage: 'none !important',
                              bgcolor: `${theme.palette.primary.main} !important`,
                              color: theme.palette.primary.white
                            }
                          }}
                        />
                      </ButtonGroup>
                    </Box>
                  </Box>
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
            disabled={isSending}
            sx={{
              bgcolor: theme.palette.primary.main,
              borderRadius: 5,
              color: theme.palette.primary.white,
              '&:hover': {
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.white
              },
              '&:disabled': {
                bgcolor: 'rgba(0, 0, 0, 0.12)',
                color: 'rgba(0, 0, 0, 0.26)'
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSendNow}
            disabled={isSending}
            color='primary'
            sx={{
              textTransform: 'none',
              px: 3,
              mr: 3,
              borderRadius: 5,
              background: 'none',
              bgcolor: 'primary.main',
              color: theme.palette.primary.white,
              '&:hover': {
                bgcolor: 'primary.main'
              },
              '&:disabled': {
                bgcolor: 'rgba(0, 0, 0, 0.12)',
                color: 'rgba(0, 0, 0, 0.26)'
              }
            }}
            endIcon={isSending ? <CircularProgress size={20} color='inherit' /> : <SendHorizonal size={20} />}
          >
            {isSending ? 'Sending...' : 'Confirm Send Now'}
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

      <Snackbar
        open={alertOpen}
        autoHideDuration={6000}
        onClose={handleCloseAlert}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseAlert} severity={alertSeverity} sx={{ width: '100%' }}>
          {alertMessage}
        </Alert>
      </Snackbar>

      <LeadInfoDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} leadId={selectedLead?.leadId} />
    </Box>
  )
}

export default PendingApprovalList
