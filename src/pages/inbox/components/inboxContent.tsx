import React, { useState } from 'react'
import { Box, Typography, Tabs, Tab, CardHeader, useTheme, Tooltip, dividerClasses } from '@mui/material'
import EmailList from './emailList'
import EmailDetails from './emailDetails'
import { useInbox } from 'src/context/inbox/InboxContext'
import { AtSign, Linkedin } from 'lucide-react'
import FilterListIcon from '@mui/icons-material/FilterList'
import SearchIcon from '@mui/icons-material/Search'

const InboxContent: React.FC = () => {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null)
  const [tabIndex, setTabIndex] = useState(0)
  const { emailData, fetchEmailsForThread, emailThreads } = useInbox()
  const theme = useTheme() // Dark mode

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId)
    fetchEmailsForThread(threadId)
  }

  const handleCloseEmailDetails = () => {
    setSelectedThreadId(null)
  }

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabIndex(newValue)
  }

  // Find the selected thread object
  const selectedThread = emailThreads.find(thread => thread.threadId === selectedThreadId)
  console.log('selectedThreadId', selectedThreadId)
  console.log('selectedThread', selectedThread)
  console.log('emailThreads', emailThreads)

  return (
    <Box
      sx={{
        display: 'flex',
        height: '100%',
        overflow: 'hidden',
        bgcolor: theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : theme.palette.primary.white
        // bgcolor: theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : 'red'
      }}
    >
      <Box
        sx={{
          width: { xs: '100%', sm: '470px' },
          p: 0,
          borderRight: '1px solid #e0e0e0',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: theme.palette.mode === 'dark' ? theme.palette.customColors.main : theme.palette.primary.white
        }}
      >
        <CardHeader
          title={
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '95%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography color={'primary.black'} variant='h6' fontWeight='500' sx={{ textAlign: 'left' }}>
                  Conversations
                </Typography>
                <Tooltip title='coming soon'>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid #e0e0e0',
                      borderRadius: '50px',
                      padding: '4px'
                    }}
                  >
                    <FilterListIcon />
                  </div>
                </Tooltip>
              </div>
              <div style={{ position: 'relative' }}>
                <SearchIcon
                  sx={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#999',
                    fontSize: '20px'
                  }}
                />
                <input
                  type='text'
                  placeholder='Search a lead...'
                  disabled
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 40px',
                    border: '1px solid #e0e0e0',
                    borderRadius: '6px',
                    backgroundColor: theme.palette.primary.white,
                    color: '#999',
                    cursor: 'not-allowed'
                  }}
                />
              </div>
            </div>
          }
          // sx={{ borderBottom: '1px solid #e0e0e0', p: 2 }}
        />
        <Tabs
          value={tabIndex}
          onChange={handleTabChange}
          variant='fullWidth'
          sx={{
            display: 'none',
            borderBottom: '1px solid #e0e0e0',
            // borderBottom: '1px solid yellow',
            backgroundColor:
              theme.palette.mode === 'dark' ? theme.palette.customColors.main : theme.palette.primary.white
            // theme.palette.mode === 'dark' ? theme.palette.customColors.main : 'red'
          }}
        >
          <Tab
            // icon={<AtSign size={16} />}
            iconPosition='start'
            label=''
            sx={{
              textTransform: 'none',
              bgcolor: theme.palette.primary.white
            }}
          />
          {/* <Tab icon={<Linkedin size={16} />} iconPosition='start' label='LinkedIn' sx={{ textTransform: 'none' }} /> */}
        </Tabs>
        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 0 }}>
          {tabIndex === 0 && (
            <EmailList
              selectedThreadId={selectedThreadId || undefined}
              threads={emailThreads as any[]}
              onSelect={handleSelectThread}
            />
          )}
          {/* {tabIndex === 1 && (
            <Typography variant='body2' color='textSecondary' sx={{ p: 2 }}>
              LinkedIn content goes here.
            </Typography>
          )} */}
        </Box>
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          // marginBottom: '10px',
          overflowY: 'auto',
          // bgcolor: theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : theme.palette.primary.white
          bgcolor: theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : theme.palette.primary.white
          // bgcolor: theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : 'red'
        }}
      >
        {selectedThreadId && selectedThread ? (
          <EmailDetails
            thread={emailThreads.find(thread => thread.threadId === selectedThreadId)}
            threadId={selectedThreadId}
            subject={selectedThread.subject}
            onClose={handleCloseEmailDetails}
          />
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <Typography variant='h6' color='textSecondary'>
              Select a thread to view its details
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default InboxContent
