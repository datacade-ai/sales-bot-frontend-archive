import React, { useState, useEffect } from 'react'
import { Tabs, Tab, Box, Tooltip } from '@mui/material'
import SingleTab from './singleTab'
import { EditorState, ContentState } from 'draft-js'
import { PendingEmail } from 'src/services/pending-approval/pendingApproval.service'
import { useTheme } from '@mui/material/styles'
import { motion } from 'framer-motion'
import { editContent } from 'src/services/pending-approval/pendingApproval.service'
import { Mail, Linkedin } from 'lucide-react'

interface Content {
  id: number
  subject: string
  body: string
  type: 'email' | 'followup' | 'linkedin_message' | 'linkedin_connection_message' | 'linkedin_followup'
  order: number
  status: string
}

interface NavTabsProps {
  email: PendingEmail
  emailData: {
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
  }
  handleInputChange: (
    emailId: number,
    field: 'subject' | 'body',
    value: string | EditorState,
    followupId?: number
  ) => void
  handleEditorChange: (
    emailId: number,
    editorState: EditorState,
    followupId?: number,
    linkedInContentId?: number
  ) => void
  isRegenerating?: boolean
  fetchPendingEmails: (page: number, recordsOnPage: number, campaignId?: number) => Promise<void>
  currentPage: number
  selectedCampaign: { parentId: number; name: string } | null
  isAnyContentEditing: boolean
  onEditingStateChange: (editing: boolean) => void
}

const htmlToEditorState = async (html: string): Promise<EditorState> => {
  if (!html) return EditorState.createEmpty()

  // Only import and use htmlToDraft on the client side
  if (typeof window !== 'undefined') {
    const htmlToDraft = (await import('html-to-draftjs')).default
    const contentBlock = htmlToDraft(html)
    if (contentBlock) {
      const contentState = ContentState.createFromBlockArray(contentBlock.contentBlocks, contentBlock.entityMap)
      return EditorState.createWithContent(contentState)
    }
  }
  return EditorState.createEmpty()
}

const NavTabs: React.FC<NavTabsProps> = ({
  email,
  emailData,
  handleInputChange,
  handleEditorChange,
  isRegenerating = false,
  fetchPendingEmails,
  currentPage,
  selectedCampaign,
  isAnyContentEditing,
  onEditingStateChange
}) => {
  const theme = useTheme()
  const [activeTab, setActiveTab] = useState<number>(0)
  const [isEditing, setIsEditing] = useState(false)

  // Group and order contents
  const emailContents = email.contents.filter(content => content.type === 'email').sort((a, b) => a.order - b.order)

  const followupContents = email.contents
    .filter(content => content.type === 'followup')
    .sort((a, b) => a.order - b.order)

  const linkedInContents = email.contents
    .filter(content => content.type === 'linkedin_message' || content.type === 'linkedin_followup')
    .sort((a, b) => a.order - b.order)

  // Combine the arrays in the desired order: emails first, then followups, then LinkedIn content
  const orderedContents = [...emailContents, ...followupContents, ...linkedInContents]

  // Update totalTabs calculation
  const totalTabs = orderedContents.length

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isEditing) return

      if (event.key === 'ArrowLeft') {
        setActiveTab(prev => Math.max(0, prev - 1))
      } else if (event.key === 'ArrowRight') {
        setActiveTab(prev => Math.min(totalTabs - 1, prev + 1))
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [totalTabs, isEditing])

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    if (isAnyContentEditing) {
      return
    }
    setActiveTab(newValue)
    setIsEditing(false)
  }

  const getEditorContent = async (tabIndex: number) => {
    const content = orderedContents[tabIndex]
    if (!content) return EditorState.createEmpty()

    // Use emailData if it exists, otherwise create from HTML content
    return emailData[content.id]?.body || (await htmlToEditorState(content.body))
  }

  // Add state to handle editor content loading
  const [currentEditorState, setCurrentEditorState] = useState<EditorState>(EditorState.createEmpty())

  // Add new state for local changes
  const [currentSubject, setCurrentSubject] = useState<string>('')

  // Update useEffect to set initial values
  useEffect(() => {
    const loadEditorContent = async () => {
      const editorState = await getEditorContent(activeTab)
      setCurrentEditorState(editorState)
      setCurrentSubject(getSubject(activeTab))
    }
    loadEditorContent()
  }, [activeTab, email.contents, emailData])

  const getTabLabel = (index: number) => {
    const content = orderedContents[index]
    if (!content) return ''

    switch (content.type) {
      case 'email':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Mail size={16} />
            First Email
          </Box>
        )
      case 'followup':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Mail size={16} />
            {`Email Follow-up ${content.order}`}
          </Box>
        )
      case 'linkedin_message':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Linkedin size={16} />
            {`LinkedIn Message ${content.order + 1}`}
          </Box>
        )
      case 'linkedin_connection_message':
        return 'Connection Request'
      case 'linkedin_followup':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Linkedin size={16} />
            {`LinkedIn Follow-up ${content.order}`}
          </Box>
        )
      default:
        return ''
    }
  }

  const getSubject = (tabIndex: number) => {
    const content = orderedContents[tabIndex]
    if (!content) return ''

    // Handle null subjects for LinkedIn messages
    if (content.type.includes('linkedin_') && content.subject === null) {
      return 'LinkedIn Message'
    }

    return emailData[content.id]?.subject || content.subject || ''
  }

  // Modify onSubjectChange to only update local state
  const onSubjectChange = (value: string) => {
    const content = orderedContents[activeTab]
    if (!content) return
    // Only update the local state, don't trigger parent updates
    setCurrentSubject(value)
  }

  // Modify onEditorStateChange to only update local state
  const onEditorStateChange = (editorState: EditorState) => {
    const content = orderedContents[activeTab]
    if (!content) return
    // Only update the local state, don't trigger parent updates
    setCurrentEditorState(editorState)
  }

  const handleContentUpdate = async (contentId: number, body: string, subject: string | null) => {
    try {
      await editContent(contentId, body, subject)
      // Add a small delay before refetching
      await new Promise(resolve => setTimeout(resolve, 500))
      // Refetch with current page and campaign
      await fetchPendingEmails(currentPage, 10, selectedCampaign?.parentId)
    } catch (error) {
      console.error('Failed to update content:', error)
      throw error
    }
  }

  // console.log('EMAIL....', email)

  return (
    <Box px={0} sx={{ width: '100%' }}>
      {/* <Tooltip title='Use ← → arrow keys to navigate between tabs' followCursor={true} arrow> */}
      <Box>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label='email tabs'
          variant='scrollable'
          scrollButtons='auto'
          TabIndicatorProps={{ sx: { display: 'none' } }}
          sx={{
            ml: 4,
            maxWidth: 'calc(100% - 32px)',
            '& .MuiTabs-scroller': {
              overflow: 'scroll !important',
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              '-ms-overflow-style': 'none',
              'scrollbar-width': 'none'
            },
            '& .MuiTabs-flexContainer': {
              gap: 1
            },
            '& .MuiTab-root': {
              pointerEvents: isAnyContentEditing ? 'none' : 'auto',
              opacity: isAnyContentEditing ? 0.5 : 1
            }
          }}
        >
          {Array.from({ length: totalTabs }).map((_, index) => (
            <Tab
              key={index}
              label={getTabLabel(index)}
              sx={{
                mt: 3,
                '&.Mui-selected': {
                  color: theme.palette.primary.textPurple,
                  backgroundColor: theme.palette.primary.lightPink,
                  borderRadius: '6px'
                }
              }}
            />
          ))}
        </Tabs>

        {/* Render content for active tab */}
        <Box sx={{ mt: 2 }}>
          <SingleTab
            subject={currentSubject}
            editorState={currentEditorState}
            onSubjectChange={onSubjectChange}
            onEditorStateChange={onEditorStateChange}
            isRegenerating={isRegenerating}
            contentId={orderedContents[activeTab].id}
            onContentUpdate={handleContentUpdate}
            isEditing={isEditing}
            setIsEditing={editing => {
              setIsEditing(editing)
              onEditingStateChange(editing)
            }}
            contentType={orderedContents[activeTab].type}
          />
        </Box>
      </Box>
      {/* </Tooltip> */}
    </Box>
  )
}

export default NavTabs
