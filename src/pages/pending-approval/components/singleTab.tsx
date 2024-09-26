// // SingleTab.tsx

// import React, { useState, useRef, useEffect } from 'react'
// import { TextField, Box, Paper, Typography, Tooltip } from '@mui/material'
// import dynamic from 'next/dynamic'
// import { EditorState, convertToRaw, convertFromRaw } from 'draft-js'
// import { useTheme } from '@mui/material/styles'
// import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
// import { Suspense } from 'react'
// import draftToHtml from 'draftjs-to-html'

// // Dynamically import the React Draft Wysiwyg editor
// const ReactDraftWysiwyg = dynamic(() => import('react-draft-wysiwyg').then(mod => mod.Editor), {
//   ssr: false,
//   loading: () => <p>Loading Editor...</p>,
//   // Add this line:
//   suspense: true
// })

// interface SingleTabProps {
//   subject: string
//   editorState: EditorState
//   onSubjectChange: (value: string) => void
//   onEditorStateChange: (editorState: EditorState) => void
// }

// const SingleTab: React.FC<SingleTabProps> = React.memo(
//   ({ subject, editorState, onSubjectChange, onEditorStateChange }) => {
//     const theme = useTheme()
//     const [isEditing, setIsEditing] = useState(false)
//     const editorRef = useRef<HTMLDivElement>(null)

//     useEffect(() => {
//       const handleClickOutside = (event: MouseEvent) => {
//         if (editorRef.current && !editorRef.current.contains(event.target as Node)) {
//           setIsEditing(false)
//         }
//       }

//       document.addEventListener('mousedown', handleClickOutside)
//       return () => {
//         document.removeEventListener('mousedown', handleClickOutside)
//       }
//     }, [])

//     const handleClick = () => {
//       setIsEditing(true)
//     }

//     const renderPage = () => {
//       const contentState = editorState.getCurrentContent()
//       const rawContent = convertToRaw(contentState)
//       const markup = draftToHtml(rawContent)

//       return (
//         <Box>
//           <Tooltip title='Click to Edit' arrow placement='top-end'>
//             <Paper
//               onClick={handleClick}
//               sx={{
//                 // p: 2,
//                 cursor: 'pointer',
//                 borderRadius: '8px',
//                 minHeight: '308px',
//                 overflowY: 'auto',
//                 // boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
//                 // transition: 'box-shadow 0.3s ease-in-out',
//                 '&:hover': {
//                   // boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
//                 },
//                 '&::-webkit-scrollbar': {
//                   width: '6px',
//                   padding: '0px 20px 0px 20px',
//                   backgroundColor: 'transparent'
//                 },
//                 '&::-webkit-scrollbar-track': {
//                   backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
//                   borderRadius: '3px',
//                   margin: '20px 0px 20px 0px'
//                 },
//                 '&::-webkit-scrollbar-thumb': {
//                   backgroundColor: theme.palette.primary.main,
//                   borderRadius: '5px',
//                   '&:hover': {
//                     backgroundColor: theme.palette.primary.dark
//                   }
//                 }
//               }}
//             >
//               <TextField
//                 variant='outlined'
//                 label='Subject'
//                 value={subject}
//                 contentEditable={false}
//                 // onChange={e => onSubjectChange(e.target.value)}
//                 fullWidth
//                 margin='normal'
//                 sx={{ marginBottom: '16px' }}
//               />
//               <Box
//                 sx={{
//                   p: 4,
//                   cursor: 'pointer',
//                   border: '1px solid #ccc',
//                   borderRadius: '8px'
//                 }}
//               >
//                 <div className='rendered-content' dangerouslySetInnerHTML={{ __html: markup }} />
//               </Box>
//             </Paper>
//           </Tooltip>
//         </Box>
//       )
//     }

//     const renderEditor = () => (
//       <Box ref={editorRef}>
//         <TextField
//           variant='outlined'
//           label='Subject'
//           value={subject}
//           onChange={e => onSubjectChange(e.target.value)}
//           fullWidth
//           margin='normal'
//           sx={{ marginBottom: '16px' }}
//         />

//         <Box
//           sx={{
//             '& .editorClassName::-webkit-scrollbar': {
//               width: '6px',
//               // paddingRight: '12px',
//               padding: '0px 20px 0px 20px',
//               // margin: '0px px 0px -12px',
//               backgroundColor: 'transparent'
//             },
//             '& .editorClassName::-webkit-scrollbar-track': {
//               backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
//               borderRadius: '3px',
//               margin: '20px 0px 20px 0px'
//               // maxHeight: '10px !important'
//             },
//             '& .editorClassName::-webkit-scrollbar-thumb': {
//               backgroundColor: theme.palette.primary.main,
//               borderRadius: '5px',
//               '&:hover': {
//                 backgroundColor: theme.palette.primary.dark
//               }
//             }
//           }}
//         >
//           <Suspense fallback={<p>Loading Editor...</p>}>
//             <ReactDraftWysiwyg
//               editorState={editorState}
//               onEditorStateChange={onEditorStateChange}
//               toolbarClassName='toolbarClassName'
//               wrapperClassName='wrapperClassName'
//               editorClassName='editorClassName'
//               toolbarStyle={{
//                 backgroundColor:
//                   theme.palette.mode === 'dark'
//                     ? theme.palette.customColors.darkPaperBg
//                     : theme.palette.background.paper,
//                 borderColor: theme.palette.mode === 'dark' ? 'transparent' : theme.palette.divider
//               }}
//               editorStyle={{
//                 border: '1px solid #ccc',
//                 borderRadius: '8px',
//                 padding: '16px',
//                 minHeight: '308px',
//                 maxHeight: '308px',
//                 overflowY: 'auto',
//                 boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
//                 transition: 'box-shadow 0.3s ease-in-out'
//               }}
//               onFocus={() => {
//                 const editorElement = document.querySelector('.editorClassName') as HTMLElement
//                 if (editorElement) {
//                   editorElement.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)'
//                 }
//               }}
//               onBlur={() => {
//                 const editorElement = document.querySelector('.editorClassName') as HTMLElement
//                 if (editorElement) {
//                   editorElement.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)'
//                 }
//               }}
//               toolbar={{
//                 options: [
//                   'inline',
//                   // 'blockType',
//                   // 'list',
//                   // 'textAlign',
//                   'link',
//                   // 'embedded',
//                   'emoji',
//                   // 'image',
//                   // 'remove',
//                   'history'
//                 ]
//               }}
//             />
//           </Suspense>
//         </Box>
//       </Box>
//     )

//     return isEditing ? renderEditor() : renderPage()
//   }
// )

// // Add display name
// SingleTab.displayName = 'SingleTab'

// export default SingleTab

import React, { useState, useRef, useEffect, Suspense } from 'react'
import { TextField, Box, Paper, Typography, Tooltip } from '@mui/material'
import dynamic from 'next/dynamic'
import { EditorState, convertToRaw } from 'draft-js'
import { useTheme } from '@mui/material/styles'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import draftToHtml from 'draftjs-to-html'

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

  const handleClick = () => {
    setIsEditing(true)
  }

  const renderPage = () => {
    const contentState = editorState.getCurrentContent()
    const rawContent = convertToRaw(contentState)
    const markup = draftToHtml(rawContent)

    return (
      <Box>
        <Tooltip title='Click to Edit' arrow placement='top-end'>
          <Paper
            onClick={handleClick}
            sx={{
              cursor: 'pointer',
              borderRadius: '8px',
              minHeight: '308px',
              overflowY: 'auto',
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
            <TextField
              variant='outlined'
              label='Subject'
              value={subject}
              contentEditable={false}
              fullWidth
              margin='normal'
              sx={{ marginBottom: '16px' }}
            />
            <Box
              sx={{
                p: 4,
                cursor: 'pointer',
                border: '1px solid #ccc',
                borderRadius: '8px'
              }}
            >
              <div className='rendered-content' dangerouslySetInnerHTML={{ __html: markup }} />
            </Box>
          </Paper>
        </Tooltip>
      </Box>
    )
  }

  const renderEditor = () => (
    <Box ref={editorRef}>
      <TextField
        variant='outlined'
        label='Subject'
        value={subject}
        onChange={e => onSubjectChange(e.target.value)}
        fullWidth
        margin='normal'
        sx={{ marginBottom: '16px' }}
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
                theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : theme.palette.background.paper,
              borderColor: theme.palette.mode === 'dark' ? 'transparent' : theme.palette.divider
            }}
            editorStyle={{
              border: '1px solid #ccc',
              borderRadius: '8px',
              padding: '16px',
              minHeight: '308px',
              maxHeight: '308px',
              overflowY: 'auto',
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
