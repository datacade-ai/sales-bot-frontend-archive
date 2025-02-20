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
  Divider,
  Skeleton
} from '@mui/material'
import { CalendarClock, SendHorizonal, Trash2, ListFilter, RotateCw, Play } from 'lucide-react'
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
import { motion } from 'framer-motion'
import { startFlow } from 'src/services/pending-approval/pendingApproval.service'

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

const EmailCardSkeleton = () => {
  const theme = useTheme()

  return (
    <Card
      sx={{
        marginBottom: 0,

        padding: '16px',
        marginTop: '20px',
        boxShadow: 'none',
        backgroundColor: theme => (theme.palette.mode === 'dark' ? '#161616' : theme.palette.primary.white)
      }}
    >
      <CardContent
        sx={{
          borderRadius: '10px',
          padding: '0px',
          boxShadow: 'rgba(99, 99, 99, 0.2) 0px 2px 8px 0px',
          height: '550px'
        }}
      >
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Box display='flex' flexDirection='column'>
              {/* Header with avatar and name */}
              <Box display='flex' alignItems='center' gap={2} pl={5} pt={3} pb={2}>
                <Skeleton variant='circular' width={45} height={45} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant='text' width={150} height={24} />
                  <Skeleton variant='text' width={200} height={20} />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '200px', mr: 5 }}>
                  <Skeleton variant='rounded' width={180} height={32} />
                </Box>
              </Box>

              {/* Tabs skeleton */}
              <Box sx={{ px: 2 }}>
                <Skeleton variant='rectangular' width='100%' height={50} />
                <Box sx={{ mt: 2 }}>
                  <Skeleton variant='rectangular' width='100%' height={250} />
                </Box>
              </Box>

              {/* Action buttons */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  px: 5,
                  mt: 5
                }}
              >
                {/* Left buttons */}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Skeleton variant='rounded' width={100} height={40} />
                  <Skeleton variant='rounded' width={100} height={40} />
                </Box>
                {/* Right button */}
                <Skeleton variant='rounded' width={120} height={40} />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

const PendingApprovalList: React.FC = () => {
  const router = useRouter()
  const {
    pendingEmails,
    // scheduleEmail,
    fetchPendingEmails,
    // sendEmailNow,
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
      linkedInContent: {
        [key: number]: {
          id: number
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

  // Add new loading state
  const [isLoading, setIsLoading] = useState(true)

  // Add new state for tracking which email's flow is starting
  const [startingFlowId, setStartingFlowId] = useState<number | null>(null)

  const [isAnyContentEditing, setIsAnyContentEditing] = useState(false)
  const [activeEditingId, setActiveEditingId] = useState<number | null>(null)

  useEffect(() => {
    // This will run only after the component has mounted on the client side
    setIsClient(true)
    console.log('selectedLead', selectedLead)
  }, [selectedLead])

  useEffect(() => {
    if (isClient) {
      const fetchData = async () => {
        setIsLoading(true) // Set loading to true before fetching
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
        } finally {
          setIsLoading(false) // Set loading to false after fetching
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
          followups: {},
          linkedInContent: {}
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

  const handleOpenDiscardDialog = (event: React.MouseEvent, orgleadId: number) => {
    event.stopPropagation() // Prevent triggering the lead click event
    setLeadIdToDiscard(orgleadId)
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

  // const handleSmartSchedule = async (emailId: number) => {
  //   try {
  //     const { subject, body, isEdited, followups } = emailData[emailId]
  //     const htmlBody = convertDraftToHtml(body)

  //     const updatedFollowups = Object.values(followups)
  //       .filter(data => data.isEdited)
  //       .map(data => ({
  //         followupId: data.id,
  //         subject: data.subject,
  //         body: convertDraftToHtml(data.body)
  //       }))

  //     await scheduleEmail(emailId, htmlBody, subject, isEdited, updatedFollowups)

  //     await fetchPendingEmails(currentPage, 10)
  //   } catch (err) {
  //     console.error(`Failed to schedule email with ID ${emailId}:`, err)
  //   }
  // }

  // const handleOpenDialog = (emailId: number) => {
  //   setEmailIdToSend(emailId)
  //   setDialogOpen(true)
  // }

  // const handleSendNow = async () => {
  //   if (emailIdToSend !== null) {
  //     setIsSending(true) // Set loading state when starting
  //     try {
  //       const { subject, body, isEdited, followups } = emailData[emailIdToSend]
  //       const htmlBody = convertDraftToHtml(body)
  //       const email = pendingEmails.find(email => email.id === emailIdToSend)
  //       if (email) {
  //         const updatedFollowups = Object.values(followups)
  //           .filter(data => data.isEdited)
  //           .map(data => ({
  //             followupId: data.id,
  //             subject: data.subject,
  //             body: convertDraftToHtml(data.body)
  //           }))

  //         const result = await sendEmailNow(
  //           email.lead.email,
  //           htmlBody,
  //           subject,
  //           emailIdToSend,
  //           isEdited,
  //           updatedFollowups
  //         )
  //         if (result.success) {
  //           setAlertMessage('Email sent successfully')
  //           setAlertSeverity('success')
  //         } else {
  //           console.error(`Failed to send email with ID ${emailIdToSend}:`, result.error)
  //           let parsedError = result.error ? JSON.parse(result.error) : 'failed to send email'
  //           setAlertMessage(parsedError.message || 'Failed to send email')
  //           setAlertSeverity('error')
  //         }
  //         setAlertOpen(true)
  //         await fetchPendingEmails(currentPage, 10)
  //       } else {
  //         console.error(`Email with ID ${emailIdToSend} not found`)
  //         setAlertMessage(`Email with ID ${emailIdToSend} not found`)
  //         setAlertSeverity('error')
  //         setAlertOpen(true)
  //       }
  //     } catch (err) {
  //       console.error(`Failed to send email with ID ${emailIdToSend}:`, err)
  //       // Extract the error message from the caught error
  //       const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred while sending the email'
  //       let parsedError = errorMessage ? JSON.parse(errorMessage) : 'failed to send email'
  //       setAlertMessage(parsedError.message)
  //       setAlertSeverity('error')
  //       setAlertOpen(true)
  //     } finally {
  //       setIsSending(false) // Reset loading state when done
  //       setDialogOpen(false)
  //       setEmailIdToSend(null)
  //     }
  //   }
  // }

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

  const handleEditorChange = (
    emailId: number,
    editorState: EditorState,
    followupId?: number,
    linkedInContentId?: number
  ) => {
    setEmailData(prev => ({
      ...prev,
      [emailId]: {
        ...prev[emailId],
        ...(followupId
          ? {
              followups: {
                ...prev[emailId].followups,
                [followupId]: {
                  ...prev[emailId].followups[followupId],
                  body: editorState,
                  isEdited: true
                }
              }
            }
          : linkedInContentId
          ? {
              linkedInContent: {
                ...prev[emailId].linkedInContent,
                [linkedInContentId]: {
                  ...prev[emailId].linkedInContent?.[linkedInContentId],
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
    console.log('Selected campaign:', campaign)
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
      const result = await regenerateEmail(email.organizationLeadId)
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

  const handleStartFlow = async (email: PendingEmail) => {
    setStartingFlowId(email.id) // Set loading state
    try {
      await startFlow(email.organizationLeadId, email.campaignId)
      setAlertMessage('Flow started successfully')
      setAlertSeverity('success')
      setAlertOpen(true)
      await fetchPendingEmails(currentPage, 10, selectedCampaign?.parentId)
    } catch (error) {
      setAlertMessage('Failed to start flow')
      setAlertSeverity('error')
      setAlertOpen(true)
      console.error('Failed to start flow:', error)
    } finally {
      setStartingFlowId(null) // Reset loading state
    }
  }

  const handleEditingStateChange = (editing: boolean, emailId: number) => {
    setIsAnyContentEditing(editing)
    setActiveEditingId(editing ? emailId : null)
  }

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
      <motion.div
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 100 }}
        transition={{ duration: 0.5 }}
      >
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
          <Typography
            fontSize={30}
            color={theme.palette.primary.black}
            fontWeight={600}
            sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
          >
            Emails Awaiting Approval{' '}
            <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <svg width='35' height='35' viewBox='0 0 21 20' fill='none' xmlns='https://example.invalid'>
                <path
                  fillRule='evenodd'
                  clipRule='evenodd'
                  d='M4.53631 6.9273C4.75393 6.57142 5.22436 6.45603 5.58705 6.66955L5.9644 6.89171C7.12942 7.57759 7.9551 8.06265 8.64697 8.38181C9.32314 8.69372 9.81444 8.819 10.2987 8.819C10.783 8.819 11.2743 8.69373 11.9504 8.38181C12.6423 8.06265 13.468 7.57759 14.633 6.89171L15.0103 6.66955C15.373 6.45603 15.8435 6.57142 16.0611 6.9273C16.2787 7.28318 16.1611 7.74477 15.7984 7.9583L15.3861 8.20104C14.2639 8.86172 13.3723 9.38664 12.6021 9.74193C11.8082 10.1081 11.0872 10.3219 10.2987 10.3219C9.51018 10.3219 8.78917 10.1081 7.9953 9.74193C7.22511 9.38664 6.33352 8.86173 5.21131 8.20104L4.799 7.9583C4.43631 7.74477 4.3187 7.28318 4.53631 6.9273Z'
                  fill='#995AEB'
                ></path>
                <path
                  fillRule='evenodd'
                  clipRule='evenodd'
                  d='M8.40592 2H12.1915C13.7009 1.99999 14.8969 1.99998 15.8479 2.10214C16.8231 2.2069 17.6322 2.42646 18.3258 2.92793C18.7178 3.21141 19.0641 3.5512 19.353 3.93588C19.8641 4.61638 20.0878 5.41029 20.1946 6.36722C20.2987 7.30037 20.2987 8.47384 20.2987 9.95493V10.0451C20.2987 11.5262 20.2987 12.6996 20.1946 13.6328C20.0878 14.5897 19.8641 15.3836 19.353 16.0641C19.0641 16.4488 18.7178 16.7886 18.3258 17.0721C17.6322 17.5735 16.8231 17.7931 15.8479 17.8979C14.8969 18 13.7009 18 12.1915 18H8.40594C6.89649 18 5.70055 18 4.74954 17.8979C3.77429 17.7931 2.96518 17.5735 2.27165 17.0721C1.87961 16.7886 1.53331 16.4488 1.24441 16.0641C0.733336 15.3836 0.509572 14.5897 0.402803 13.6328C0.298687 12.6996 0.298696 11.5262 0.298706 10.0451V9.95491C0.298696 8.47383 0.298687 7.30036 0.402803 6.36722C0.509572 5.41029 0.733336 4.61638 1.24441 3.93588C1.53331 3.5512 1.87961 3.21141 2.27165 2.92793C2.96518 2.42646 3.77429 2.2069 4.74954 2.10214C5.70055 1.99998 6.89648 1.99999 8.40592 2ZM4.91623 3.59614C4.07291 3.68673 3.56748 3.85788 3.18032 4.13783C2.91208 4.33179 2.67514 4.56428 2.47747 4.82748C2.19216 5.20737 2.01773 5.7033 1.92541 6.53078C1.83148 7.37259 1.83041 8.46376 1.83041 10C1.83041 11.5362 1.83148 12.6274 1.92541 13.4692C2.01773 14.2967 2.19216 14.7926 2.47747 15.1725C2.67514 15.4357 2.91208 15.6682 3.18032 15.8622C3.56748 16.1421 4.07291 16.3133 4.91623 16.4039C5.77416 16.496 6.88622 16.4971 8.45187 16.4971H12.1455C13.7112 16.4971 14.8232 16.496 15.6812 16.4039C16.5245 16.3133 17.0299 16.1421 17.4171 15.8622C17.6853 15.6682 17.9223 15.4357 18.1199 15.1725C18.4053 14.7926 18.5797 14.2967 18.672 13.4692C18.7659 12.6274 18.767 11.5362 18.767 10C18.767 8.46376 18.7659 7.37259 18.672 6.53078C18.5797 5.7033 18.4053 5.20737 18.1199 4.82748C17.9223 4.56428 17.6853 4.33179 17.4171 4.13783C17.0299 3.85788 16.5245 3.68673 15.6812 3.59614C14.8232 3.50398 13.7112 3.50293 12.1455 3.50293H8.45187C6.88622 3.50293 5.77416 3.50398 4.91623 3.59614Z'
                  fill='#201F29'
                ></path>
              </svg>
              <Box
                sx={{
                  position: 'absolute',
                  top: -12,
                  right: -20,
                  // backgroundColor: theme.palette.primary.lightPink,
                  backgroundColor: theme.palette.primary.main,
                  color: theme.palette.primary.white,
                  borderRadius: '50px',
                  padding: '12px 4px',
                  fontSize: '14px',
                  fontWeight: 600,
                  border: '2px solid black',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  minWidth: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {totalRecords}
              </Box>
            </Box>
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
                transition: 'transform 0.3s, color 0.3s, background-color 0.3s',
                '&:hover': {
                  transform: 'scale(1.1)',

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
            <MenuItem
              onClick={handleAllCampaignsSelect}
              selected={selectedCampaign === null}
              disabled={isFilterLoading}
            >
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
      </motion.div>
      {isLoading ? (
        <motion.div
          initial={{ opacity: 0, x: 200 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -200 }}
          transition={{ duration: 0.5 }}
        >
          <Box sx={{ px: 2 }}>
            {[1, 2, 3].map((_, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <EmailCardSkeleton />
              </motion.div>
            ))}
          </Box>
        </motion.div>
      ) : pendingEmails.length > 0 ? (
        pendingEmails.map((email: PendingEmail, index: number) => (
          // <motion.div
          //   initial={{ opacity: 0, x: -100 }}
          //   animate={{ opacity: 1, x: 0 }}
          //   exit={{ opacity: 0, x: 100 }}
          //   transition={{ duration: 0.5, delay: index * 0.1 }}
          //   key={email.id}
          // >
          <Card
            key={email.id}
            style={{
              marginBottom: 20,
              padding: '16px',
              marginTop: '20px',
              // border: '1px solid #e8deef',
              // boxShadow: '0px 4px 12px rgba(0,0,0,0.5)',
              boxShadow: 'none',
              backgroundColor: theme.palette.mode === 'dark' ? '#161616' : theme.palette.primary.white,
              pointerEvents: isAnyContentEditing && activeEditingId !== email.id ? 'none' : 'auto',
              opacity: isAnyContentEditing && activeEditingId !== email.id ? 0.5 : 1
              // backgroundColor: 'transparent'
            }}
          >
            <CardContent
              sx={{
                // border: '1px solid #D0D5DD',
                borderRadius: '10px',
                padding: '0px',
                boxShadow: 'rgba(99, 99, 99, 0.2) 0px 2px 8px 0px'
              }}
            >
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
                    <div>
                      <NavTabs
                        email={email}
                        emailData={emailData}
                        handleInputChange={handleInputChange}
                        handleEditorChange={handleEditorChange}
                        isRegenerating={isRegenerating === email.id}
                        fetchPendingEmails={fetchPendingEmails}
                        currentPage={currentPage}
                        selectedCampaign={selectedCampaign}
                        isAnyContentEditing={isAnyContentEditing}
                        onEditingStateChange={editing => handleEditingStateChange(editing, email.id)}
                      />
                    </div>

                    {/* Buttons */}
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        px: 5,
                        mt: 5
                      }}
                    >
                      {/* Left side button */}
                      <ButtonGroup variant='contained' aria-label='regenerate action'>
                        <Button
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            background: 'none',
                            backgroundColor: theme.palette.primary.white,
                            color: theme.palette.primary.black,
                            borderRadius: '50px',
                            border: '1px solid #D0D5DD !important',
                            boxShadow: 'none',
                            px: 5,
                            width: '100px',
                            py: 2,
                            cursor: 'pointer',
                            transition: 'transform 0.3s, color 0.3s',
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
                              border: 'none',
                              transform: 'scale(1.02)'
                            }
                          }}
                          onClick={event => handleOpenDiscardDialog(event, email.organizationLeadId)}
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
                            transition: 'transform 0.3s, color 0.3s',
                            '&:hover': {
                              backgroundImage: 'none !important',
                              bgcolor: `${theme.palette.primary.main} !important`,
                              color: theme.palette.primary.white,
                              transform: 'scale(1.02)'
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
                        {/* <Button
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
                          </Button> */}
                        {/* <Button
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
                          /> */}
                        <Button
                          onClick={() => handleStartFlow(email)}
                          startIcon={startingFlowId === email.id ? <CircularProgress size={20} /> : <Play size={20} />}
                          disabled={startingFlowId !== null}
                          sx={{
                            background: 'none',
                            backgroundColor: theme.palette.primary.main,
                            color: theme.palette.primary.white,
                            borderRadius: '50px',
                            // border: '1px solid #D0D5DD',
                            boxShadow: 'none',
                            transition: 'transform 0.3s, color 0.3s',
                            '&:hover': {
                              transform: 'scale(1.1)',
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
                          {startingFlowId === email.id ? 'Starting...' : 'Start Flow'}
                        </Button>
                      </ButtonGroup>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
          // </motion.div>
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
          {/* <Button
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
          </Button> */}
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

      <LeadInfoDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        leadId={selectedLead?.organizationLeadId}
      />
    </Box>
  )
}

export default PendingApprovalList
