import React, { useState, useEffect } from 'react'
import { Tabs, Tab, Box, Tooltip } from '@mui/material'
import SingleTab from './singleTab'
import { EditorState, ContentState } from 'draft-js'
import { PendingEmail } from 'src/services/pending-approval/pendingApproval.service'
import { useTheme } from '@mui/material/styles'
import { motion } from 'framer-motion'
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
}

const htmlToEditorState = async (html: string): Promise<EditorState> => {
  if (!html) return EditorState.createEmpty()
  
  // Only import and use htmlToDraft on the client side
  if (typeof window !== 'undefined') {
    const htmlToDraft = (await import('html-to-draftjs')).default
    const contentBlock = htmlToDraft(html)
    if (contentBlock) {
      const contentState = ContentState.createFromBlockArray(
        contentBlock.contentBlocks,
        contentBlock.entityMap
      )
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
  isRegenerating = false
}) => {
  const theme = useTheme()
  const [activeTab, setActiveTab] = useState<number>(0)

  // Group and order contents
  const emailAndFollowupContents = email.contents
    .filter(content => content.type === 'email' || content.type === 'followup')
    .sort((a, b) => {
      // Put emails first, then sort by order
      if (a.type === 'email' && b.type !== 'email') return -1
      if (a.type !== 'email' && b.type === 'email') return 1
      return a.order - b.order
    })

  const linkedInContents = email.contents
    .filter(
      content =>
        content.type === 'linkedin_message' || 
        content.type === 'linkedin_followup'
    )
    .sort((a, b) => a.order - b.order)

  // Combine the arrays in the desired order
  const orderedContents = [...emailAndFollowupContents, ...linkedInContents]

  // Update totalTabs calculation to exclude connection messages
  const totalTabs = orderedContents.length

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        setActiveTab(prev => Math.max(0, prev - 1))
      } else if (event.key === 'ArrowRight') {
        setActiveTab(prev => Math.min(totalTabs - 1, prev + 1))
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [totalTabs])

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  const getEditorContent = async (tabIndex: number) => {
    const content = email.contents[tabIndex]
    if (!content) return EditorState.createEmpty()

    // Use emailData if it exists, otherwise create from HTML content
    return emailData[content.id]?.body || await htmlToEditorState(content.body)
  }

  // Add state to handle editor content loading
  const [currentEditorState, setCurrentEditorState] = useState<EditorState>(EditorState.createEmpty())

  // Use useEffect to load editor content when tab changes
  useEffect(() => {
    const loadEditorContent = async () => {
      const editorState = await getEditorContent(activeTab)
      setCurrentEditorState(editorState)
    }
    loadEditorContent()
  }, [activeTab, email.contents, emailData])

  const getTabLabel = (index: number) => {
    const content = email.contents[index]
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
    const content = email.contents[tabIndex]
    if (!content) return ''

    // Handle null subjects for LinkedIn messages
    if (content.type.includes('linkedin_') && content.subject === null) {
      return 'LinkedIn Message'
    }

    return emailData[content.id]?.subject || content.subject || ''
  }

  const onSubjectChange = (value: string) => {
    const content = email.contents[activeTab]
    if (!content) return
    handleInputChange(content.id, 'subject', value)
  }

  const onEditorStateChange = (editorState: EditorState) => {
    const content = email.contents[activeTab]
    if (!content) return
    handleEditorChange(content.id, editorState)
  }

  console.log('EMAIL', email)

  return (
    <Box
      px={0}
      sx={{
        width: '100%'
      }}
    >
      <Tooltip title='Use ← → arrow keys to navigate between tabs' followCursor={true} arrow>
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
            }
          }}
        >
          {/* Generate tabs using orderedContents instead of the original array */}
          {orderedContents.map((content, index) => (
            <Tab
              key={index}
              label={getTabLabel(email.contents.indexOf(content))}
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
      </Tooltip>
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: 0.7,
          ease: 'easeOut'
        }}
      >
        {' '}
        <SingleTab
          subject={getSubject(activeTab)}
          editorState={currentEditorState}
          onSubjectChange={onSubjectChange}
          onEditorStateChange={onEditorStateChange}
          isRegenerating={isRegenerating}
        />
      </motion.div>
    </Box>
  )
}

export default NavTabs
