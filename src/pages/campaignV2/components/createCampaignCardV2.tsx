import React, { useState } from 'react'
import {
  Card,
  CardContent,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid
} from '@mui/material'
import { BsFillRocketTakeoffFill } from 'react-icons/bs'
import { useRouter } from 'next/router'
import { styled, keyframes } from '@mui/system'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import { useTheme } from '@mui/material/styles'

// my version
import AddBoxIcon from '@mui/icons-material/AddBox'
import AddCircleIcon from '@mui/icons-material/AddCircle'
import CreateIcon from '@mui/icons-material/Create'
import Tooltip from '@mui/material/Tooltip'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import AddIcon from '@mui/icons-material/Add'
import { FcUpload } from 'react-icons/fc'
import { FcRules } from 'react-icons/fc'

// Gradient animation
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const AnimatedCard = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(45deg,#301934, #825AC9, #301934)',
  // background: 'linear-gradient(45deg, #995AEB , #2BCDFC, #995AEB);',
  backgroundSize: '300% 300%',
  width: '100%',
  height: '180px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'background-color 0.2s, transform 0.2s',
  animation: `${gradientAnimation} 6s ease infinite`,
  '&:hover': {
    backgroundColor: '#e5d8f2',
    transform: 'scale(1.05)', // Slight scaling on hover
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)'
  }
}))

const CreateNewCampaignCard = () => {
  const theme = useTheme()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const goToCreateCampaign = () => {
    console.log('do something ')
    router.push('/campaignV2/create', {
      query: { csv: 'false' }
    })
  }

  const goToUploadLeads = () => {
    router.push({
      pathname: '/campaignV2/create',
      query: { csv: 'true' }
    })
  }

  const handleClick = () => {
    // just uncomment setOpen(true) to open the dialog and comment out goToCreateCampaign() to open the dialog
    goToCreateCampaign()
    // setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <>
      <Tooltip title='Create New Campaign' placement='left'>
        <AnimatedCard onClick={handleClick} sx={{ width: '75px', height: '75px', borderRadius: '50px' }}>
          <AddIcon style={{ fontSize: 60, color: '#FFF' }} />
        </AnimatedCard>
      </Tooltip>

      <Dialog
        open={open}
        onClose={handleClose}
        sx={{
          '& .MuiDialog-container': {
            alignItems: 'center',
            justifyContent: 'center'
          },
          '& .MuiDialog-paper': {
            width: '500px',
            margin: 0
          }
        }}
      >
        <DialogTitle sx={{ backgroundColor: 'primary.white', color: 'primary.black' }}>Create New Campaign</DialogTitle>
        <DialogContent sx={{ backgroundColor: 'primary.white' }}>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Card
                sx={{
                  backgroundColor: 'primary.white',
                  transition: 'all 0.2s ease-in-out',

                  '&:hover': { scale: `1.05 !important` }
                }}
                onClick={() => {
                  goToCreateCampaign()
                }}
              >
                <CardContent
                  sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Typography textAlign={'center'} fontSize={20} fontWeight={600} color={'primary.black'} mb={2}>
                    Be my SDR
                  </Typography>
                  <FcRules size={32} />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6}>
              <Card
                sx={{
                  backgroundColor: 'primary.white',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': { scale: `1.05 !important` }
                }}
                onClick={() => {
                  goToUploadLeads()
                }}
              >
                <CardContent
                  sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Typography textAlign={'center'} fontSize={20} fontWeight={600} color={'primary.black'} mb={2}>
                    Upload leads
                  </Typography>
                  <FcUpload size={32} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: 'primary.white' }}>
          {/* <Button onClick={handleClose}>Cancel</Button> */}
          <Button
            onClick={goToCreateCampaign}
            variant='contained'
            color='primary'
            sx={{
              borderRadius: '30px',
              background: 'none !important',
              backgroundColor: `${theme.palette.primary.main} !important`,
              color: 'primary.white !important',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                background: 'none !important',
                backgroundColor: `${theme.palette.primary.main} !important`,
                scale: '1.05 !important',
                color: 'primary.white !important'
              }
            }}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CreateNewCampaignCard
