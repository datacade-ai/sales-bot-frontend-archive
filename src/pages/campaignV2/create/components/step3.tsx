import React, { useState, forwardRef, useImperativeHandle, useEffect, useRef } from 'react'
import {
  Box,
  Typography,
  TextField,
  Grid,
  Chip,
  Button,
  Select,
  MenuItem,
  SelectChangeEvent,
  FormHelperText,
  Alert
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { motion } from 'framer-motion'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import { styled } from '@mui/material/styles'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule'
import EmailIcon from '@mui/icons-material/Email'
import { TimePicker } from '@mui/x-date-pickers/TimePicker'
import { DesktopTimePicker } from '@mui/x-date-pickers/DesktopTimePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs from 'dayjs'
import { Step3Validation, validateStep3, ValidationError } from 'src/utils/formValidation'
import WorkflowBuilder from '../../components/workflow/index'
import { postWorkflow, WorkflowPayload } from 'src/services/campaignV2/workflow/workflow.service'
import { WorkflowProvider } from 'src/context/campaignV2/workflow/workflowContext'

const daysOfWeek = [
  { label: 'Monday', value: 'monday' },
  { label: 'Tuesday', value: 'tuesday' },
  { label: 'Wednesday', value: 'wednesday' },
  { label: 'Thursday', value: 'thursday' },
  { label: 'Friday', value: 'friday' },
  { label: 'Saturday', value: 'saturday' },
  { label: 'Sunday', value: 'sunday' }
]

interface FollowUp {
  daysAfter: number
  order: number
}

interface Step3Props {
  campaignData: any
  onUpdate: (data: any) => void
  onWorkflowCreated: (workflowResponse: any) => void
}

export interface Step3Ref {
  validateForm: () => boolean
  updateFields: (data: any) => void
}

const SequenceBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(2),
  // padding: theme.spacing(3),
  padding: '20px 30px',
  backgroundColor: theme.palette.primary.bodyBg,
  // backgroundColor: 'red',
  borderTopLeftRadius: 10,
  borderTopRightRadius: 10
}))

const DaySelect = styled(Select)(({ theme }) => ({
  width: '80px',
  height: '40px',
  fontSize: 24,
  fontWeight: 600,
  backgroundColor: theme.palette.common.white,
  color: theme.palette.primary.main,
  border: `1px solid ${theme.palette.primary.main}`,
  borderRadius: 5,
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main
  },
  '& .MuiSelect-select': {
    padding: '8px 14px'
  }
}))

const Step3 = forwardRef<Step3Ref, Step3Props>(({ campaignData, onUpdate, onWorkflowCreated }, ref) => {
  const theme = useTheme()

  const [errors, setErrors] = useState<ValidationError[]>([])
  const [showErrors, setShowErrors] = useState(false)

  const [purpose, setPurpose] = useState(campaignData.campaignDetails?.purpose || '')
  const [selectedDays, setSelectedDays] = useState<string[]>(campaignData.campaignSettings?.dayOfWeek || [])
  const [selectedTimeRangeStart, setSelectedTimeRangeStart] = useState<string | null>(
    campaignData.campaignSettings?.allowSendingFrom || ''
  )
  const [selectedTimeRangeEnd, setSelectedTimeRangeEnd] = useState<string | null>(
    campaignData.campaignSettings?.allowSendingTo || ''
  )
  const [workflowData, setWorkflowData] = useState<any>(null)

  useEffect(() => {
    setSelectedTimeRangeStart(campaignData.campaignSettings?.allowSendingFrom || '')
    setSelectedTimeRangeEnd(campaignData.campaignSettings?.allowSendingTo || '')
    setWorkflowData(campaignData.campaignSettings?.workflow || null)
  }, [
    campaignData.campaignSettings?.allowSendingFrom,
    campaignData.campaignSettings?.allowSendingTo,
    campaignData.campaignSettings?.workflow
  ])

  const errorRef = useRef<HTMLDivElement>(null)

  const validateForm = (): boolean => {
    const validationData: Step3Validation = {
      purpose,
      selectedDays,
      timeRange: {
        start: selectedTimeRangeStart,
        end: selectedTimeRangeEnd
      },
      followups: []
    }

    const validationErrors = validateStep3(validationData)
    setErrors(validationErrors)
    setShowErrors(true)

    if (validationErrors.length > 0) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    return validationErrors.length === 0
  }

  useImperativeHandle(ref, () => ({
    validateForm: () => {
      const validationData: Step3Validation = {
        purpose: campaignData.campaignDetails?.purpose || '',
        selectedDays: selectedDays,
        timeRange: {
          start: selectedTimeRangeStart || null,
          end: selectedTimeRangeEnd || null
        },
        followups: []
      }

      const validationErrors = validateStep3(validationData)
      setErrors(validationErrors)
      setShowErrors(true)

      return validationErrors.length > 0
    },
    updateFields: (data: any) => {
      if (!data) return

      // Update time range
      if (data.campaignSettings) {
        setSelectedTimeRangeStart(data.campaignSettings.allowSendingFrom || '')
        setSelectedTimeRangeEnd(data.campaignSettings.allowSendingTo || '')
        setSelectedDays(data.campaignSettings.dayOfWeek || [])
      }

      // Update purpose
      if (data.campaignDetails?.purpose) {
        setPurpose(data.campaignDetails.purpose)
      }

      // Update campaign data
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          allowSendingFrom: data.campaignSettings?.allowSendingFrom || '',
          allowSendingTo: data.campaignSettings?.allowSendingTo || '',
          dayOfWeek: data.campaignSettings?.dayOfWeek || [],
          workflow: data.campaignSettings?.workflow || null
        },
        campaignDetails: {
          ...campaignData.campaignDetails,
          purpose: data.campaignDetails?.purpose || ''
        }
      })

      setTimeout(() => {
        validateForm()
      }, 100)
    }
  }))

  // Add error handling for form fields
  const getErrorMessage = (fieldName: string): string | undefined => {
    return errors.find(error => error.field === fieldName)?.message
  }

  const handleDayToggle = (day: string) => {
    const updatedDays = selectedDays.includes(day) ? selectedDays.filter(d => d !== day) : [...selectedDays, day]

    setSelectedDays(updatedDays)
    onUpdate({
      campaignSettings: {
        ...campaignData.campaignSettings,
        dayOfWeek: updatedDays
      }
    })
  }

  const handleTimeChange = (type: 'start' | 'end', value: string) => {
    if (type === 'start') {
      setSelectedTimeRangeStart(value)
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          allowSendingFrom: value,
          allowSendingTo: selectedTimeRangeEnd
        }
      })
    } else {
      setSelectedTimeRangeEnd(value)
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          allowSendingFrom: selectedTimeRangeStart,
          allowSendingTo: value
        }
      })
    }
  }

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <Typography variant='h6' sx={{ mb: 2, color: theme.palette.primary.main, fontWeight: 'bold' }}>
      {children}
    </Typography>
  )

  const handleWorkflowUpdate = async (workflowData: any) => {
    try {
      const response = await postWorkflow(workflowData)
      const workflowId = response.id

      // Update campaign data with workflow ID at the base level
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          workflow: workflowData // Keep workflow data in settings
        },
        workflowId: workflowId // Add workflowId to base level
      })

      onWorkflowCreated(response)
    } catch (error) {
      console.error('Error saving workflow:', error)
    }
  }

  // const handleWorkflowSave = async (workflowData: any) => {
  //   try {
  //     const response = await postWorkflow(workflowData)
  //     onWorkflowCreated(response)
  //   } catch (error) {
  //     console.error('Error saving workflow:', error)
  //   }
  // }

  return (
    <>
      <div ref={errorRef}>
        {showErrors && errors.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Alert severity='error'>
              <Typography variant='subtitle2'>Please fix the following errors:</Typography>
              <Box component='ul' sx={{ m: 0, pl: 2 }}>
                {errors.map((error, index) => (
                  <li key={index}>{error.message}</li>
                ))}
              </Box>
            </Alert>
          </Box>
        )}
      </div>

      <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={5} mt={5}>
        Select the days of the week for your campaign schedule
      </Typography>

      <Grid container spacing={1} sx={{ mb: 3 }}>
        {daysOfWeek.map(day => {
          const isSelected = selectedDays.includes(day.value)
          console.log(`Day ${day.value} selected:`, isSelected)

          return (
            <Grid item key={day.value} mb={5}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Chip
                  label={day.label}
                  clickable
                  onClick={() => handleDayToggle(day.value)}
                  sx={{
                    ml: 1,
                    borderRadius: '50px',
                    padding: '5px 20px',
                    height: 'auto',
                    fontSize: '16px',
                    fontWeight: 500,
                    border: '2px solid',
                    borderColor: isSelected ? theme.palette.primary.main : '#e3e3e3',
                    color: isSelected ? theme.palette.primary.white : '#344054',
                    backgroundColor: isSelected ? theme.palette.primary.main : theme.palette.primary.white,
                    '&:hover': {
                      backgroundColor: isSelected ? theme.palette.primary.main : theme.palette.primary.white,
                      color: isSelected ? theme.palette.primary.white : theme.palette.primary.main,
                      border: `2px solid ${theme.palette.primary.main}`
                    },
                    '& .MuiChip-label': {
                      padding: 0
                    },
                    boxShadow: isSelected ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
                  }}
                />
              </motion.div>
            </Grid>
          )
        })}
      </Grid>
      {showErrors && getErrorMessage('selectedDays') && (
        <FormHelperText error sx={{ mt: -2, mb: 2 }}>
          {getErrorMessage('selectedDays')}
        </FormHelperText>
      )}

      <div style={{ borderTop: '1px solid #EEEEEE', paddingTop: 10, paddingBottom: 10 }}></div>
      <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={2}>
        Select time ranges:
      </Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={2}>
          <div
            style={{
              width: '100%',
              height: '38px',
              borderRadius: '8px',
              border:
                showErrors && getErrorMessage('timeRange.start')
                  ? `1px solid ${theme.palette.error.main}`
                  : '1px solid rgba(0, 0, 0, 0.13)',
              padding: '0px 14px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <input
              aria-label='Start Time'
              type='time'
              step='1800'
              value={selectedTimeRangeStart || ''}
              onChange={e => {
                const time = e.target.value
                const [hours, minutes] = time.split(':')
                const roundedMinutes = Math.round(parseInt(minutes) / 30) * 30
                const adjustedTime = `${hours}:${roundedMinutes === 0 ? '00' : '30'}`
                handleTimeChange('start', adjustedTime)
              }}
              style={{
                fontFamily: 'sans-serif',

                width: '100%',
                height: '100%',
                border: 'none',
                outline: 'none'
              }}
            />
          </div>
          {showErrors && getErrorMessage('timeRange.start') && (
            <FormHelperText error>{getErrorMessage('timeRange.start')}</FormHelperText>
          )}
        </Grid>
        <Grid item xs={12} md={2}>
          <div
            style={{
              width: '100%',
              height: '38px',
              borderRadius: '8px',
              border:
                showErrors && getErrorMessage('timeRange.end')
                  ? `1px solid ${theme.palette.error.main}`
                  : '1px solid rgba(0, 0, 0, 0.13)',
              padding: '0px 14px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <input
              aria-label='End Time'
              type='time'
              step='1800'
              value={selectedTimeRangeEnd || ''}
              onChange={e => {
                const time = e.target.value
                const [hours, minutes] = time.split(':')
                const roundedMinutes = Math.round(parseInt(minutes) / 30) * 30
                const adjustedTime = `${hours}:${roundedMinutes === 0 ? '00' : '30'}`
                handleTimeChange('end', adjustedTime)
              }}
              style={{
                fontFamily: 'sans-serif',
                width: '100%',
                height: '50%',
                border: 'none',
                outline: 'none'
              }}
            />
          </div>
          {showErrors && getErrorMessage('timeRange.end') && (
            <FormHelperText error>{getErrorMessage('timeRange.end')}</FormHelperText>
          )}
        </Grid>
      </Grid>

      <Box sx={{ mb: 0, position: 'relative', mt: 10, borderTop: '1px solid #EEEEEE', pt: 4 }}>
        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={2}>
          Campaign Workflow
        </Typography>
        <Box sx={{ height: '600px', border: '1px solid #EEEEEE', borderRadius: '8px', overflow: 'hidden', width: '1400px' }}>
          <WorkflowProvider>
            <WorkflowBuilder workflow={workflowData} onChange={handleWorkflowUpdate} />
          </WorkflowProvider>
        </Box>
      </Box>
    </>
  )
})

Step3.displayName = 'Step3'
export default Step3
