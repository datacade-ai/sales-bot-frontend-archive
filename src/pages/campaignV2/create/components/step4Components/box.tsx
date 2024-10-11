import React, { useState } from 'react'
import {
  Box,
  Grid,
  Avatar,
  Typography,
  useTheme,
  Modal,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material'
import InfoIcon from '@mui/icons-material/Info'
import { keyframes } from '@mui/system'

const waveAnimation = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`

function BoxComponent({
  data,
  onBotSelect,
  isSelected
}: {
  data: any
  onBotSelect: (bot: any) => void
  isSelected: boolean
}) {
  const theme = useTheme()
  const [open, setOpen] = useState(false)

  const handleOpen = (event: React.MouseEvent) => {
    event.stopPropagation()
    setOpen(true)
  }
  const handleClose = () => setOpen(false)

  const handleBoxClick = () => {
    if (onBotSelect) {
      onBotSelect(data)
    }
  }

  return (
    <>
      <Box
        mt={10}
        onClick={handleBoxClick}
        sx={{
          position: 'relative',
          width: 250,
          height: 300,
          borderRadius: '2em',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
          cursor: 'pointer',
          backgroundColor: isSelected ? theme.palette.action.selected : theme.palette.customColors.bodyBg,
          pt: 3,
          px: 2,
          '&:hover .wave': {
            backgroundColor: theme.palette.customColors.highlight,
            top: '5%'
          },
          '&:hover .content': {
            color: 'white',
            transition: 'color 0.5s ease'
          },
          border: isSelected ? `2px solid ${theme.palette.primary.main}` : 'none'
        }}
      >
        <IconButton
          onClick={handleOpen}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 2,
            color: theme.palette.text.primary
          }}
        >
          <InfoIcon />
        </IconButton>

        <Box
          className='wave'
          sx={{
            position: 'absolute',
            top: '105%',
            left: '-50%',
            width: '200%',
            height: '200%',
            backgroundColor: theme.palette.customColors.highlight,
            borderRadius: '38%',
            transform: 'rotate(0deg)',
            transition: 'all 0.5s ease',
            animation: `${waveAnimation} 15s linear infinite`,
            '&:hover': {
              transform: 'scale(1.05)',
              cursor: 'pointer'
            }
          }}
        />
        <Grid
          container
          direction='column'
          justifyContent='center'
          alignItems='center'
          spacing={1}
          sx={{ position: 'relative', zIndex: 1 }}
          className='content'
        >
          <Grid item>
            <Avatar alt={data.name} src={data.image} sx={{ width: 75, height: 75 }} />
          </Grid>
          <Grid item>
            <Typography className='content'>{data.name}</Typography>
          </Grid>
        </Grid>
      </Box>
      
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby='modal-modal-title'
        aria-describedby='modal-modal-description'
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      >
        <Box
          sx={{
            width: '90%',
            maxWidth: 600,
            bgcolor: theme.palette.background.paper,
            border: '2px solid',
            borderColor: theme.palette.divider,
            boxShadow: 24,
            borderRadius: 2,
            p: 4,
            maxHeight: '90vh',
            overflowY: 'auto'
          }}
        >
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Avatar
                alt={data.name}
                src={data.image}
                sx={{ width: 120, height: 120, margin: 'auto', display: 'block' }}
              />
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography variant="h4" component="h2" gutterBottom>
                {data.name}
              </Typography>
              <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                {data.description}
              </Typography>
            </Grid>
          </Grid>
          <Divider sx={{ my: 3 }} />
          <List>
            <ListItem>
              <ListItemText primary="Tone" secondary={data.tone} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Language" secondary={data.language} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Formality" secondary={data.formality} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Word Choice" secondary={data.wordChoice} />
            </ListItem>
          </List>
        </Box>
      </Modal>
    </>
  )
}

export default BoxComponent