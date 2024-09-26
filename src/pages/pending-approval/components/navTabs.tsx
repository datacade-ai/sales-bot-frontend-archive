// NavTabs.tsx

import React, { useState } from 'react'
import { Tabs, Tab, Box } from '@mui/material'
import SingleTab from './singleTab'
import { EditorState } from 'draft-js'
import { PendingEmail } from 'src/services/pending-approval/pendingApproval.service'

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
    }
  }
  handleInputChange: (
    emailId: number,
    field: 'subject' | 'body',
    value: string | EditorState,
    followupId?: number
  ) => void
  handleEditorChange: (emailId: number, editorState: EditorState, followupId?: number) => void
}

const NavTabs: React.FC<NavTabsProps> = ({ email, emailData, handleInputChange, handleEditorChange }) => {
  const [activeTab, setActiveTab] = useState<number>(0)

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  const getEditorContent = (tabIndex: number) => {
    if (tabIndex === 0) {
      return emailData[email.id]?.body || EditorState.createEmpty()
    } else if (email.followups[tabIndex - 1]) {
      const followupId = email.followups[tabIndex - 1].id
      return emailData[email.id]?.followups[followupId]?.body || EditorState.createEmpty()
    }
    return EditorState.createEmpty()
  }

  const getSubject = (tabIndex: number) => {
    if (tabIndex === 0) {
      return emailData[email.id]?.subject || ''
    } else if (email.followups[tabIndex - 1]) {
      const followupId = email.followups[tabIndex - 1].id
      return emailData[email.id]?.followups[followupId]?.subject || ''
    }
    return ''
  }

  const onSubjectChange = (value: string) => {
    handleInputChange(email.id, 'subject', value, activeTab === 0 ? undefined : email.followups[activeTab - 1].id)
  }

  const onEditorStateChange = (editorState: EditorState) => {
    handleEditorChange(email.id, editorState, activeTab === 0 ? undefined : email.followups[activeTab - 1].id)
  }

  return (
    <Box>
      <Tabs value={activeTab} onChange={handleTabChange} aria-label='email tabs'>
        <Tab label='Initial Message' />
        {email.followups.map((_, index) => (
          <Tab key={index} label={`Follow-up ${index + 1}`} />
        ))}
      </Tabs>
      <SingleTab
        subject={getSubject(activeTab)}
        editorState={getEditorContent(activeTab)}
        onSubjectChange={onSubjectChange}
        onEditorStateChange={onEditorStateChange}
      />
    </Box>
  )
}

export default NavTabs
