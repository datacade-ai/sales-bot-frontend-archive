import React, { useState, useRef, useEffect, Suspense } from 'react'
import { TextField, Box, Paper, Typography, Tooltip, Button, Skeleton, Chip, CircularProgress } from '@mui/material'
import dynamic from 'next/dynamic'
import { EditorState, convertToRaw } from 'draft-js'
import { useTheme } from '@mui/material/styles'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import draftToHtml from 'draftjs-to-html'
import EditIcon from '@mui/icons-material/Edit'
import { motion } from 'framer-motion'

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
  isRegenerating?: boolean
  contentId: number
  onContentUpdate?: (contentId: number, body: string, subject: string | null) => Promise<void>
  isEditing: boolean
  setIsEditing: (editing: boolean) => void
  contentType: string
}

const SingleTab: React.FC<SingleTabProps> = ({
  subject,
  editorState,
  onSubjectChange,
  onEditorStateChange,
  isRegenerating = false,
  contentId,
  onContentUpdate,
  isEditing,
  setIsEditing,
  contentType
}) => {
  const theme = useTheme()
  const [isSaving, setIsSaving] = useState(false)
  const editorRef = useRef<HTMLDivElement>(null)
  
  // Add local state for tracking changes
  const [localEditorState, setLocalEditorState] = useState(editorState)
  const [localSubject, setLocalSubject] = useState(subject)

  // Update local state when props change
  useEffect(() => {
    setLocalEditorState(editorState)
    setLocalSubject(subject)
  }, [editorState, subject])

  const handleSave = async () => {
    if (!onContentUpdate) return

    setIsSaving(true)
    try {
      const contentState = localEditorState.getCurrentContent()
      const rawContent = convertToRaw(contentState)
      const htmlContent = draftToHtml(rawContent)

      // Only send subject for email type, null for others
      const subjectToSend = contentType === 'email' ? localSubject : null

      await onContentUpdate(contentId, htmlContent, subjectToSend)
      
      // Only update parent state after successful save
      onEditorStateChange(localEditorState)
      onSubjectChange(localSubject)
      setIsEditing(false)

    } catch (error) {
      console.error('Failed to save content:', error)
      throw error
    } finally {
      setIsSaving(false)
    }
  }

  const handleLocalSubjectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSubject(e.target.value)
  }

  const handleLocalEditorChange = (newEditorState: EditorState) => {
    setLocalEditorState(newEditorState)
  }

  const renderPage = () => {
    if (isRegenerating) {
      return (
        <motion.div
          initial={{ opacity: 0 }} // Initial state: completely transparent
          animate={{ opacity: 1 }} // Final state: fully visible
          exit={{ opacity: 0 }} // Exit state: fade back to transparency
          transition={{
            duration: 1, // Duration of the animation in seconds
            ease: 'easeInOut' // Smooth easing
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2, position: 'relative', bgcolor: 'red' }}>
              <Skeleton width={100} height={40} sx={{ position: 'absolute', bottom: '17px', right: '10px' }} />
            </Box>
            <Paper sx={{ borderRadius: '0px', minHeight: '308px', boxShadow: 'none', bgcolor: 'primary.white' }}>
              <Box sx={{ borderTop: '1px solid #ccc', borderBottom: '1px solid #ccc', py: 4, px: 4 }}>
                <Skeleton width='60%' height={30} />
              </Box>
              <Box sx={{ p: 4 }}>
                <Skeleton width='100%' height={20} sx={{ mb: 1 }} />
                <Skeleton width='90%' height={20} sx={{ mb: 1 }} />
                <Skeleton width='95%' height={20} sx={{ mb: 1 }} />
                <Skeleton width='85%' height={20} sx={{ mb: 1 }} />
                <Skeleton width='70%' height={20} />
              </Box>
            </Paper>
          </Box>
        </motion.div>
      )
    }

    const contentState = editorState.getCurrentContent()
    const rawContent = convertToRaw(contentState)
    const markup = draftToHtml(rawContent)

    const showSubjectLabel = !contentType.includes('linkedin_')

    return (
      <Box>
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
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0px 16px',
              marginBottom: '10px',
              marginTop: '10px'
            }}
          >
            {subject && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: theme.palette.primary.black,
                  fontWeight: '600',
                  borderRadius: '0px',
                  mt: '30px'
                }}
              >
                <div
                  style={{
                    padding: '3px 5px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    backgroundColor: theme.palette.primary.white,
                    borderRadius: '6px',
                    gap: '5px'
                  }}
                >
                  {showSubjectLabel && (
                    <Typography
                      variant='body1'
                      sx={{
                        fontWeight: '600',
                        color: theme.palette.primary.black
                      }}
                    >
                      Subject:
                    </Typography>
                  )}
                  <div className='rendered-content' dangerouslySetInnerHTML={{ __html: subject }} />
                </div>
              </Box>
            )}

            <Box sx={{ mt: '30px' }}>
              <Button
                startIcon={<EditIcon />}
                onClick={() => setIsEditing(true)}
                variant='contained'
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
              >
                Edit
              </Button>
            </Box>
          </div>
          <Box
            sx={{
              mx: 3,
              px: 2,
              cursor: 'pointer',
              borderRadius: '8px',
              color: theme.palette.primary.black,
              bgcolor: theme.palette.primary.white
            }}
          >
            <div
              className='rendered-content'
              dangerouslySetInnerHTML={{ __html: markup }}
            />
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
        <Button
          onClick={handleSave}
          variant='contained'
          color='primary'
          disabled={isSaving}
          startIcon={isSaving ? <CircularProgress size={20} /> : null}
          sx={{
            bgcolor: theme.palette.primary.main,
            color: theme.palette.primary.white,
            '&:hover': {
              bgcolor: theme.palette.primary.dark
            }
          }}
        >
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </Box>
      {subject !== '' && (
        contentType === 'email' ? (
          <TextField
            variant='outlined'
            label='Subject'
            value={decodeHTMLEntities(localSubject)}
            onChange={handleLocalSubjectChange}
            fullWidth
            margin='normal'
            sx={{ width: '98%', ml: 4, bgcolor: theme.palette.primary.white }}
          />
        ) : (
          <Box sx={{ ml: 4, mt: 2, mb: 2 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: theme.palette.primary.white,
                padding: '8px 12px',
                borderRadius: '6px',
                gap: '5px'
              }}
            >
              {!contentType.includes('linkedin_') && (
                <Typography
                  variant='body1'
                  sx={{
                    fontWeight: '600',
                    color: theme.palette.primary.black
                  }}
                >
                  Subject:
                </Typography>
              )}
              <div className='rendered-content' dangerouslySetInnerHTML={{ __html: subject }} />
            </div>
          </Box>
        )
      )}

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
            editorState={localEditorState}
            onEditorStateChange={handleLocalEditorChange}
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

  // Add this helper function at the component level, before the return statement
  const decodeHTMLEntities = (text: string) => {
    const textarea = document.createElement('textarea')
    textarea.innerHTML = text
    return textarea.value
  }

  return isEditing ? renderEditor() : renderPage()
}

// Wrap with React.memo and set display name
const MemoizedSingleTab = React.memo(SingleTab)
MemoizedSingleTab.displayName = 'SingleTab'

export default SingleTab
