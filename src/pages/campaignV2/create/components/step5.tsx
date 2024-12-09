import React, { ReactNode, useRef, useState, forwardRef, useImperativeHandle } from 'react'
import { Typography, Box, useTheme, TextField, Button, Slider, Alert, FormHelperText } from '@mui/material'
import { motion } from 'framer-motion'
import { Step5Validation, validateStep5, ValidationError } from 'src/utils/formValidation'
import { GenerateEmailInstruction } from '../../../../services/campaignV2/campaignV2.service'

interface SectionTitleProps {
  children: ReactNode
}

interface Step5Props {
  campaignData: any
  onSubmit: (instructions: GenerateEmailInstruction[]) => void
  setCurrentBot: (bot: string) => void
  setCurrentPrompt: (prompt: string) => void
  setCurrentInstructions: React.Dispatch<React.SetStateAction<GenerateEmailInstruction[]>>
  onUpdate: (data: Partial<any>) => void
}

const SectionTitle: React.FC<SectionTitleProps> = ({ children }) => {
  const theme = useTheme()
  return (
    <Typography variant='h6' sx={{ mb: 2, color: theme.palette.text.secondary, fontWeight: 'bold' }}>
      {children}
    </Typography>
  )
}

const Step5 = forwardRef<{ validateForm: () => boolean; updateFields: (data: any) => void }, Step5Props>(
  ({ onSubmit, campaignData, setCurrentBot, setCurrentPrompt, setCurrentInstructions, onUpdate }, ref) => {
    const theme = useTheme()
    const topRef = useRef<HTMLDivElement>(null)

    const [errors, setErrors] = useState<ValidationError[]>([])
    const [showErrors, setShowErrors] = useState(false)
    const [campaignName, setCampaignName] = useState(campaignData.campaign?.name || '')
    const [numberOfLeads, setNumberOfLeads] = useState<number>(campaignData.campaignDetails?.leadsPerDay || 25)
    const [leadsInputValue, setLeadsInputValue] = useState<string>(numberOfLeads.toString())

    const validateForm = (): boolean => {
      const validationData: Step5Validation = {
        campaignName: campaignName.trim(),
        leadsPerDay: numberOfLeads
      }

      const validationErrors = validateStep5(validationData)
      setErrors(validationErrors)
      setShowErrors(true)

      console.log('Validating form with data:', validationData)
      console.log('Validation errors:', validationErrors)

      return validationErrors.length > 0
    }

    useImperativeHandle(ref, () => ({
      validateForm,
      updateFields: (data: any) => {
        setCampaignName(data.campaign?.name || '')
        setNumberOfLeads(data.campaignDetails?.leadsPerDay || 25)
      }
    }))

    const getErrorMessage = (fieldName: string): string | undefined => {
      const error = errors.find(e => e.field === fieldName)
      return error?.message
    }

    const handleLeadsChange = (event: Event, newValue: number | number[]) => {
      const value = newValue as number
      setNumberOfLeads(value)
      setLeadsInputValue(value.toString())
      onUpdate({
        campaignDetails: {
          ...campaignData.campaignDetails,
          leadsPerDay: value
        }
      })
    }

    const handleCampaignNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const newName = event.target.value
      setCampaignName(newName)
      onUpdate({
        campaign: {
          name: newName
        }
      })
    }

    const handleLeadsInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value
      setLeadsInputValue(value)
    }

    const handleLeadsInputBlur = () => {
      const value = Math.max(5, Math.min(parseInt(leadsInputValue) || 25, 50))
      setLeadsInputValue(value.toString())
      setNumberOfLeads(value)
      onUpdate({
        campaignDetails: {
          ...campaignData.campaignDetails,
          leadsPerDay: value
        }
      })
    }

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Box sx={{ mb: 5, width: '95%', mx: 'auto' }}>
          {showErrors && errors.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Alert severity='error' sx={{ mb: 2 }}>
                <Typography variant='subtitle2'>Please fix the following errors:</Typography>
                <Box component='ul' sx={{ m: 0, pl: 2 }}>
                  {errors.map((error, index) => (
                    <li key={index}>{error.message}</li>
                  ))}
                </Box>
              </Alert>
            </Box>
          )}

          <div ref={topRef}></div>
          <div
            style={{
              borderBottom: '1px solid #EEEEEE',
              paddingBottom: 20,
              paddingTop: 20,
              textAlign: 'left'
            }}
          >
            <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
              Launch your Campaign
            </Typography>
            <Typography color={'primary.black'}>Great job! Get ready to launch our campaign</Typography>
          </div>

          <div style={{ paddingTop: '20px' }}>
            <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
              Finally, give your campaign a name
            </Typography>
            <TextField
              sx={{ mt: 2 }}
              label='Campaign Name'
              variant='outlined'
              fullWidth
              value={campaignName}
              onChange={handleCampaignNameChange}
              error={showErrors && !!getErrorMessage('campaignName')}
              helperText={showErrors && getErrorMessage('campaignName')}
              required
              onBlur={() => {
                if (campaignName.trim().length === 0) {
                  setErrors([{ field: 'campaignName', message: 'Campaign name is required' }])
                  setShowErrors(true)
                }
              }}
            />
          </div>

          <div style={{ paddingTop: 20 }}>
            <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
              How many leads do you want to contact per day?
            </Typography>
            <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', mt: 2 }}>
              <Slider
                value={numberOfLeads}
                onChange={handleLeadsChange}
                valueLabelDisplay='auto'
                min={5}
                max={50}
                sx={{
                  flex: 1,
                  mx: 2,
                  '& .MuiSlider-rail': { backgroundColor: theme.palette.primary.main, opacity: 0.3 },
                  '& .MuiSlider-track': { backgroundColor: theme.palette.primary.main },
                  '& .MuiSlider-thumb': {
                    backgroundColor: theme.palette.primary.main,
                    border: '2px solid white',
                    '&:hover, &.Mui-focusVisible': {
                      boxShadow: `0px 0px 0px 8px ${theme.palette.primary.main}33`
                    }
                  }
                }}
              />
              <TextField
                value={leadsInputValue}
                onChange={handleLeadsInputChange}
                onBlur={handleLeadsInputBlur}
                error={showErrors && !!getErrorMessage('leadsPerDay')}
                sx={{
                  width: 60,
                  '& .MuiOutlinedInput-root': {
                    height: 40,
                    '& input': {
                      textAlign: 'center',
                      p: 0,
                      color: theme.palette.primary.black,
                      fontSize: 14,
                      fontWeight: 400
                    }
                  }
                }}
                inputProps={{
                  min: 5,
                  max: 50,
                  type: 'number'
                }}
              />
            </Box>
            {showErrors && getErrorMessage('leadsPerDay') && (
              <FormHelperText error>{getErrorMessage('leadsPerDay')}</FormHelperText>
            )}
          </div>
        </Box>
      </motion.div>
    )
  }
)

Step5.displayName = 'Step5'
export default Step5
