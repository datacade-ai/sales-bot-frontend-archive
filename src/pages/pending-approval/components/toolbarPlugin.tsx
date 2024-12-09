import React, { useCallback } from 'react'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  FORMAT_TEXT_COMMAND,
  FORMAT_ELEMENT_COMMAND,
  TextFormatType,
  ElementFormatType,
  $getSelection,
  $isRangeSelection
} from 'lexical'
import { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND } from '@lexical/list'
import { $isLinkNode, TOGGLE_LINK_COMMAND } from '@lexical/link'
import { Button, ButtonGroup, Divider, Select, MenuItem, FormControl, InputLabel, Box } from '@mui/material'
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Link
} from 'lucide-react'

const ToolbarPlugin: React.FC = () => {
  const [editor] = useLexicalComposerContext()

  // Type for text formatting (bold, italic, underline)
  const formatText = useCallback(
    (format: TextFormatType) => {
      editor.dispatchCommand(FORMAT_TEXT_COMMAND, format)
    },
    [editor]
  )

  // Type for element formatting (left, center, right, justify)
  const formatElement = useCallback(
    (format: ElementFormatType) => {
      editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, format)
    },
    [editor]
  )

  // Insert an ordered or unordered list
  const insertList = useCallback(
    (type: 'ordered' | 'unordered') => {
      if (type === 'ordered') {
        editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
      } else {
        editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
      }
    },
    [editor]
  )

  // Toggle link in the editor
  const insertLink = useCallback(() => {
    editor.update(() => {
      const selection = $getSelection()

      if ($isRangeSelection(selection)) {
        const node = selection.getNodes().find(n => $isLinkNode(n))
        const isLink = !!node

        if (isLink) {
          // Remove link if one is already applied
          editor.dispatchCommand(TOGGLE_LINK_COMMAND, null)
        } else {
          // Insert a new link
          const url = prompt('Enter the URL')
          if (url) {
            editor.dispatchCommand(TOGGLE_LINK_COMMAND, url)
          }
        }
      }
    })
  }, [editor])

  return (
    <Box className='toolbar' sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
      <ButtonGroup variant='outlined' size='small'>
        <Button onClick={() => formatText('bold')}>
          <Bold size={18} />
        </Button>
        <Button onClick={() => formatText('italic')}>
          <Italic size={18} />
        </Button>
        <Button onClick={() => formatText('underline')}>
          <Underline size={18} />
        </Button>
      </ButtonGroup>

      <Divider orientation='vertical' flexItem sx={{ mx: 1 }} />

      <ButtonGroup variant='outlined' size='small'>
        <Button onClick={() => formatElement('left')}>
          <AlignLeft size={18} />
        </Button>
        <Button onClick={() => formatElement('center')}>
          <AlignCenter size={18} />
        </Button>
        <Button onClick={() => formatElement('right')}>
          <AlignRight size={18} />
        </Button>
        <Button onClick={() => formatElement('justify')}>
          <AlignJustify size={18} />
        </Button>
      </ButtonGroup>

      <Divider orientation='vertical' flexItem sx={{ mx: 1 }} />

      <ButtonGroup variant='outlined' size='small'>
        <Button onClick={() => insertList('unordered')}>
          <List size={18} />
        </Button>
        <Button onClick={() => insertList('ordered')}>
          <ListOrdered size={18} />
        </Button>
      </ButtonGroup>

      <Button variant='outlined' size='small' onClick={insertLink} sx={{ ml: 1 }}>
        <Link size={18} />
      </Button>

      <FormControl size='small' sx={{ ml: 1, minWidth: 120 }}>
        <InputLabel id='font-size-select-label'>Font Size</InputLabel>
        <Select
          labelId='font-size-select-label'
          id='font-size-select'
          value=''
          label='Font Size'
          onChange={e => formatText(e.target.value as TextFormatType)} // Type-casting as TextFormatType
        >
          <MenuItem value='10px'>Small</MenuItem>
          <MenuItem value='16px'>Normal</MenuItem>
          <MenuItem value='20px'>Large</MenuItem>
        </Select>
      </FormControl>
    </Box>
  )
}

export default ToolbarPlugin
