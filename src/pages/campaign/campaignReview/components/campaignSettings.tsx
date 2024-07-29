import React, { useState, useContext } from 'react'
import {
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  ToggleButtonGroup,
  ToggleButton,
  Box,
  TextField,
  Divider,
  Switch
} from '@mui/material'
import { CampaignContext } from 'src/context/campaign.tsx/CampaignContext'

interface CampaignSettingsProps {
  // onCampaignNameChange: (name: string) => void
  // onSubmit: () => void
}

const CampaignSettings: React.FC<CampaignSettingsProps> = () => {
  const [personalization, setPersonalization] = useState<string>('low')
  const [approach, setApproach] = useState<string>('direct')
  // const [campaignName, setCampaignName] = useState('')
  const [time, setTime] = useState<Date | null>(new Date())
  const { createCampaign } = useContext(CampaignContext)

  const handlePersonalizationChange = (event: React.MouseEvent<HTMLElement>, newPersonalization: string | null) => {
    if (newPersonalization !== null) {
      setPersonalization(newPersonalization)
    }
  }

  const handleApproachChange = (newApproach: string) => {
    setApproach(newApproach)
  }

  // const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   setCampaignName(e.target.value)
  //   onCampaignNameChange(e.target.value)
  // }

  const handleTimeChange = (newValue: Date | null) => {
    setTime(newValue)
  }

  return (
    <Box sx={{ padding: '50px', maxWidth: '1500px', margin: '0 auto' }}>
      <Typography variant='h4' gutterBottom>
        Campaign Settings
      </Typography>
      {/* <Typography variant='h6'>Campaign Name</Typography>
      <TextField
        fullWidth
        margin='normal'
        label='Campaign Name'
        value={campaignName}
        onChange={handleNameChange}
        variant='outlined'
      /> */}
      <Typography variant='h6'>Personalization</Typography>
      <Typography variant='body2'>Lorem ipsum dolor sit amet lorem ipsum dolor sit ame</Typography>
      <ToggleButtonGroup
        value={personalization}
        exclusive
        onChange={handlePersonalizationChange}
        aria-label='personalization level'
        sx={{ marginBottom: '20px', marginTop: '10px' }}
      >
        <ToggleButton value='low'>Low</ToggleButton>
        <ToggleButton value='medium'>Medium</ToggleButton>
        <ToggleButton value='high'>High</ToggleButton>
      </ToggleButtonGroup>
      <Card variant='outlined' sx={{ padding: '10px', marginBottom: '30px' }}>
        <Typography>
          Lorem ipsum dolor sit amet lorem ipsum dolor sit ame Lorem ipsum dolor sit amet lorem ipsum dolor sit ame
        </Typography>
      </Card>
      <Typography variant='h6'>Approach</Typography>
      <Grid container spacing={2} sx={{ marginBottom: '20px', marginTop: '10px' }}>
        <Grid item xs={6}>
          <Card
            variant={approach === 'direct' ? 'outlined' : undefined}
            sx={{
              padding: '20px',
              borderColor: approach === 'direct' ? '#7c4dff' : undefined,
              borderWidth: approach === 'direct' ? '2px' : undefined,
              backgroundColor: approach === 'direct' ? '#f3ebff' : undefined
            }}
            onClick={() => handleApproachChange('direct')}
          >
            <CardContent>
              <Box display='flex' alignItems='center' justifyContent='space-between'>
                <Typography variant='h6'>Direct</Typography>
                {/* <FaBullseye size={30} /> */}
              </Box>
              <Typography variant='body2'>
                Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit amet lorem ipsum dolor sit
                ametLorem ipsum dolor sit amet lorem ipsum dolor sit
              </Typography>
              <Button size='small' sx={{ marginTop: '10px', color: '#7c4dff' }}>
                Learn More
              </Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card
            variant={approach === 'question' ? 'outlined' : undefined}
            sx={{
              padding: '20px',
              borderColor: approach === 'question' ? '#7c4dff' : undefined,
              borderWidth: approach === 'question' ? '2px' : undefined,
              backgroundColor: approach === 'question' ? '#f3ebff' : undefined
            }}
            onClick={() => handleApproachChange('question')}
          >
            <CardContent>
              <Box display='flex' alignItems='center' justifyContent='space-between'>
                <Typography variant='h6'>Question</Typography>
                {/* <FaQuestionCircle size={30} /> */}
              </Box>
              <Typography variant='body2'>
                Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit amet lorem ipsum dolor sit
                ametLorem ipsum dolor sit amet lorem ipsum dolor sit
              </Typography>
              <Button size='small' sx={{ marginTop: '10px', color: '#7c4dff' }}>
                Learn More
              </Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card
            variant={approach === 'predict' ? 'outlined' : undefined}
            sx={{
              padding: '20px',
              borderColor: approach === 'predict' ? '#7c4dff' : undefined,
              borderWidth: approach === 'predict' ? '2px' : undefined,
              backgroundColor: approach === 'predict' ? '#f3ebff' : undefined
            }}
            onClick={() => handleApproachChange('predict')}
          >
            <CardContent>
              <Box display='flex' alignItems='center' justifyContent='space-between'>
                <Typography variant='h6'>Predict</Typography>
                <Switch style={{ paddingTop: '50px' }}></Switch>
              </Box>

              <Typography variant='body2'>
                Lorem ipsum dolor sit amet lorem ipsum dolor sit ametLorem ipsum dolor sit amet lorem ipsum dolor sit
                ametLorem ipsum dolor sit amet lorem ipsum dolor sit
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Divider sx={{ marginBottom: '20px' }} />
      <Box display='flex' justifyContent='space-between'>
        <Button variant='outlined'>Cancel</Button>
        <Button variant='contained' sx={{ backgroundColor: '#7c4dff' }} onClick={createCampaign}>
          submit
        </Button>
      </Box>
    </Box>
  )
}

export default CampaignSettings
