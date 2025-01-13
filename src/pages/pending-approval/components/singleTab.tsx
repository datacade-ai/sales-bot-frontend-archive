import React, { useState, useRef, useEffect, Suspense } from 'react'
import { TextField, Box, Paper, Typography, Tooltip, Button } from '@mui/material'
import dynamic from 'next/dynamic'
import { EditorState, convertToRaw } from 'draft-js'
import { useTheme } from '@mui/material/styles'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import draftToHtml from 'draftjs-to-html'
import EditIcon from '@mui/icons-material/Edit'

// Dynamically import the React Draft Wysiwyg editor
const ReactDraftWysiwyg = dynamic(() => import('react-draft-wysiwyg').then(mod => mod.Editor), {
  ssr: false,
  loading: () => <p>Loading Editor...</p>,
  suspense: true
})

interface SingleTabProps {
  subject: string
  editorState: EditorState
  onSubjectChange: (value: string) => void
  onEditorStateChange: (editorState: EditorState) => void
}

const SingleTab: React.FC<SingleTabProps> = ({ subject, editorState, onSubjectChange, onEditorStateChange }) => {
  const theme = useTheme()
  const [isEditing, setIsEditing] = useState(false)
  const editorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (editorRef.current && !editorRef.current.contains(event.target as Node)) {
        setIsEditing(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const renderPage = () => {
    const contentState = editorState.getCurrentContent()
    const rawContent = convertToRaw(contentState)
    const markup = draftToHtml(rawContent)

    return (
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2, position: 'relative' }}>
          <Button
            startIcon={<EditIcon />}
            onClick={() => setIsEditing(true)}
            variant='contained'
            sx={{
              position: 'absolute',
              bottom: '17px',
              right: '10px',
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
          >
            Edit
          </Button>
        </Box>
        <Paper
          sx={{
            borderRadius: '8px',
            minHeight: '308px',
            overflowY: 'auto',
            bgcolor: 'transparent',
            boxShadow: 'none',
            '&::-webkit-scrollbar': {
              width: '6px',
              padding: '0px 20px 0px 20px',
              backgroundColor: 'transparent'
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
              borderRadius: '3px',
              margin: '20px 0px 20px 0px'
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: theme.palette.primary.main,
              borderRadius: '5px',
              '&:hover': {
                backgroundColor: theme.palette.primary.dark
              }
            }
          }}
        >
          <Box
            sx={{
              borderTop: '1px solid #ccc',
              borderBottom: '1px solid #ccc',
              py: 4,
              px: 4,
              color: theme.palette.primary.black,
              fontWeight: '600'
            }}
          >
            <div className='rendered-content' dangerouslySetInnerHTML={{ __html: subject }} />
          </Box>
          <Box
            sx={{
              p: 4,
              cursor: 'pointer',
              borderRadius: '8px',
              color: theme.palette.primary.black
            }}
          >
            <div className='rendered-content ' dangerouslySetInnerHTML={{ __html: markup }} />
          </Box>
        </Paper>
      </Box>
    )
  }

  const renderEditor = () => (
    <Box ref={editorRef}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button onClick={() => setIsEditing(false)} variant='outlined' color='primary' sx={{ mr: 2 }}>
          Cancel
        </Button>
      </Box>
      <TextField
        variant='outlined'
        label='Subject'
        value={subject}
        onChange={e => onSubjectChange(e.target.value)}
        fullWidth
        margin='normal'
        sx={{ width: '98%', ml: 4, bgcolor: theme.palette.primary.white }}
      />

      <Box
        sx={{
          '& .editorClassName::-webkit-scrollbar': {
            width: '6px',
            padding: '0px 20px 0px 20px',
            backgroundColor: 'transparent'
          },
          '& .editorClassName::-webkit-scrollbar-track': {
            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
            borderRadius: '3px',
            margin: '20px 0px 20px 0px'
          },
          '& .editorClassName::-webkit-scrollbar-thumb': {
            backgroundColor: theme.palette.primary.main,
            borderRadius: '5px',
            '&:hover': {
              backgroundColor: theme.palette.primary.dark
            }
          }
        }}
      >
        <Suspense fallback={<p>Loading Editor...</p>}>
          <ReactDraftWysiwyg
            editorState={editorState}
            onEditorStateChange={onEditorStateChange}
            toolbarClassName='toolbarClassName'
            wrapperClassName='wrapperClassName'
            editorClassName='editorClassName'
            toolbarStyle={{
              backgroundColor:
                theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : theme.palette.primary.white,
              borderColor: theme.palette.mode === 'dark' ? 'transparent' : theme.palette.divider
            }}
            editorStyle={{
              padding: '16px'
            }}
            onFocus={() => {
              const editorElement = document.querySelector('.editorClassName') as HTMLElement
              if (editorElement) {
                // editorElement.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)'
              }
            }}
            onBlur={() => {
              const editorElement = document.querySelector('.editorClassName') as HTMLElement
              if (editorElement) {
                // editorElement.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)'
              }
            }}
            toolbar={{
              options: ['inline', 'link', 'emoji', 'history']
            }}
          />
        </Suspense>
      </Box>
    </Box>
  )

  return isEditing ? renderEditor() : renderPage()
}

// Wrap with React.memo and set display name
const MemoizedSingleTab = React.memo(SingleTab)
MemoizedSingleTab.displayName = 'SingleTab'

export default SingleTab
