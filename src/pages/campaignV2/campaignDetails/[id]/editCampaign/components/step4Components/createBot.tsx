import React, { useState } from 'react'
import {
  Box,
  Typography,
  Button,
  Stepper,
  Step,
  StepLabel,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme
} from '@mui/material'

const CreateBot: React.FC = () => {
  const theme = useTheme()
  // State to keep track of the current step
  const [currentStep, setCurrentStep] = useState(0)

  // const handleGenerateEmail = () => {
  //   setGeneratedEmail({
  //     recipient,
  //     subject,
  //     body
  //   })
  // }

  return (
    // <Box
    //   sx={{
    //     // position: 'absolute',
    //     // top: '50%',
    //     // left: '50%',
    //     // transform: 'translate(-50%, -50%)',
    //     width: 800,
    //     borderRadius: 5,
    //     bgcolor: 'background.paper',
    //     boxShadow: 24,
    //     p: 4,
    //     display: 'flex',
    //     justifyContent: 'center',
    //     alignItems: 'center'
    //   }}
    // >
    //   <Grid container>
    //     <Grid item xs={12} sm={6} md={4}></Grid>
    //     <Grid item xs={12} sm={6} md={8}></Grid>
    //   </Grid>
    // </Box>
    <Box
      sx={{
        // mt: 1,
        padding: '20px',
        width: '500px',
        margin: 'auto',
        borderRadius: '8px',
        boxShadow: 0,
        bgcolor: 'background.paper'
      }}
    >
      <Stepper activeStep={currentStep} sx={{ mt: 2, mb: 2 }}>
        <Step>
          <StepLabel>Bot Details</StepLabel>
        </Step>
        <Step>
          <StepLabel>Customization</StepLabel>
        </Step>
        <Step>
          <StepLabel>Settings</StepLabel>
        </Step>
      </Stepper>

      {currentStep === 0 && (
        <>
          <Typography variant='h6' mt={5} textAlign={'center'}>
            Bot Details
          </Typography>
          <TextField fullWidth label='Bot Name' variant='outlined' margin='normal' sx={{ mt: 5 }} />
          <TextField
            fullWidth
            label='Description'
            variant='outlined'
            multiline
            rows={3}
            sx={{ mt: 5 }}
            margin='normal'
          />
        </>
      )}

      {currentStep === 1 && (
        <>
          <Typography variant='h6' mt={5} textAlign={'center'}>
            Personality & Customization
          </Typography>
          <FormControl fullWidth margin='normal' sx={{ mt: 5 }}>
            <InputLabel>Personality</InputLabel>
            <Select>
              <MenuItem value='Friendly'>Friendly</MenuItem>
              <MenuItem value='Professional'>Professional</MenuItem>
              <MenuItem value='Casual'>Casual</MenuItem>
            </Select>
          </FormControl>
          <Button variant='outlined' component='label'>
            Upload Avatar
            <input type='file' hidden />
          </Button>
        </>
      )}

      {currentStep === 2 && (
        <>
          <Typography variant='h6' mt={5} textAlign={'center'}>
            Settings
          </Typography>
          <TextField fullWidth label='Primary Function' variant='outlined' margin='normal' />
          <TextField fullWidth label='Default Replies' variant='outlined' multiline rows={3} margin='normal' />
        </>
      )}

      <Box mt={3} display='flex' justifyContent='space-between'>
        {currentStep > 0 && <Button onClick={() => setCurrentStep(currentStep - 1)}>Previous</Button>}
        {currentStep < 2 ? (
          <Button variant='contained' color='primary' onClick={() => setCurrentStep(currentStep + 1)}>
            Next
          </Button>
        ) : (
          <Button variant='contained' color='primary'>
            Create
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default CreateBot
