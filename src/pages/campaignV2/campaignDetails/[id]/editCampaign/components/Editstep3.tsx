import React, { useState, forwardRef, useImperativeHandle, useEffect } from 'react'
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
// import TimePicker from 'react-time-picker'
import { Step3Validation, validateStep3, ValidationError } from 'src/utils/formValidation'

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
  days: number
  daysAfter: number
}

interface Step3Props {
  campaignData: any
  onUpdate: (data: Partial<any>) => void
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

const DaySelect = styled(Select<number>)(({ theme }) => ({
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

const EditStep3 = forwardRef<{ validateForm: () => boolean }, Step3Props>(({ campaignData, onUpdate }, ref) => {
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
  const [followUps, setFollowUps] = useState<FollowUp[]>(() => {
    const savedFollowUps = campaignData.campaignSettings?.followups
    if (Array.isArray(savedFollowUps) && savedFollowUps.length > 0) {
      return savedFollowUps.map(followup => ({
        days: followup.days || 0,
        daysAfter: followup.daysAfter || 0
      }))
    }
    // Default to initial email if no followups
    return [{ days: 0, daysAfter: 0 }]
  })

  console.log('Initialized followUps:', followUps)

  useEffect(() => {
    setSelectedTimeRangeStart(campaignData.campaignSettings?.allowSendingFrom || '')
    setSelectedTimeRangeEnd(campaignData.campaignSettings?.allowSendingTo || '')
  }, [campaignData.campaignSettings?.allowSendingFrom, campaignData.campaignSettings?.allowSendingTo])

  useEffect(() => {
    setPurpose(campaignData.campaignDetails?.purpose || '')
  }, [campaignData.campaignDetails?.purpose])

  const validateForm = (): boolean => {
    const validationData: Step3Validation = {
      purpose,
      selectedDays,
      timeRange: {
        start: selectedTimeRangeStart,
        end: selectedTimeRangeEnd
      },
      followups: followUps
    }

    const validationErrors = validateStep3(validationData)
    setErrors(validationErrors)
    setShowErrors(true)

    return validationErrors.length === 0
  }

  useImperativeHandle(ref, () => ({
    validateForm
  }))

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

  const handleTimeChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const value = e.target.value
    setter(value)

    onUpdate({
      campaignSettings: {
        ...campaignData.campaignSettings,
        allowSendingFrom: setter === setSelectedTimeRangeStart ? value : selectedTimeRangeStart,
        allowSendingTo: setter === setSelectedTimeRangeEnd ? value : selectedTimeRangeEnd,
        dayOfWeek: selectedDays,
        followups: followUps
      }
    })
  }

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <Typography variant='h6' sx={{ mb: 2, color: theme.palette.primary.main, fontWeight: 'bold' }}>
      {children}
    </Typography>
  )

  const handleAddFollowUp = () => {
    const newFollowUps = [...followUps, { days: 0, daysAfter: 0 }]
    setFollowUps(newFollowUps)
    onUpdate({
      campaignSettings: {
        ...campaignData.campaignSettings,
        followups: newFollowUps
      }
    })
  }

  const handleRemoveLastFollowUp = () => {
    if (followUps.length > 2) {
      const newFollowUps = followUps.slice(0, -1)
      setFollowUps(newFollowUps)
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          followups: newFollowUps
        }
      })
    }
  }

  const handleDayChange = (index: number) => (event: SelectChangeEvent<unknown>, child: React.ReactNode) => {
    const newValue = Number(event.target.value)
    const updatedFollowUps = [...followUps]
    updatedFollowUps[index] = {
      ...updatedFollowUps[index],
      daysAfter: newValue,
      days: newValue
    }
    setFollowUps(updatedFollowUps)
    onUpdate({
      campaignSettings: {
        ...campaignData.campaignSettings,
        followups: updatedFollowUps
      }
    })
  }

  const handleDaySelect = (day: string) => {
    const newSelectedDays = selectedDays.includes(day) ? selectedDays.filter(d => d !== day) : [...selectedDays, day]

    setSelectedDays(newSelectedDays)
    onUpdate({
      campaignSettings: {
        ...campaignData.campaignSettings,
        selectedDays: newSelectedDays
      }
    })
  }

  const handlePurposeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setPurpose(value)
    onUpdate({
      campaignDetails: {
        ...campaignData.campaignDetails,
        purpose: value
      }
    })
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Box sx={{ mb: 5, width: '95%', mx: 'auto' }}>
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

        <Typography
          fontSize={18}
          sx={{ pb: 2, borderTop: '1px solid #EEEEEE', pt: 4 }}
          fontWeight={'500'}
          color={'primary.black'}
        >
          Campaign Purpose
        </Typography>
        <TextField
          fullWidth
          value={purpose}
          onChange={handlePurposeChange}
          multiline
          rows={4}
          error={showErrors && !!getErrorMessage('purpose')}
          helperText={showErrors && getErrorMessage('purpose')}
          sx={{
            mb: 4,
            '& .MuiOutlinedInput-input': {
              border: 'none',
              fontSize: 15,
              color: theme.palette.primary.black,
              fontWeight: 500,

              '&::placeholder': {
                opacity: 0.7
                // color: 'primary.black'
              }
            }
          }}
        />

        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={5}>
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

        <div style={{ borderTop: '1px solid #EEEEEE', paddingTop: 20, paddingBottom: 20 }}></div>
        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={2}>
          Select time ranges:
        </Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={5}>
            <div
              style={{
                width: '100%',
                height: '56px',
                borderRadius: '8px',
                border:
                  showErrors && getErrorMessage('timeRange.start')
                    ? `1px solid ${theme.palette.error.main}`
                    : '1px solid rgba(0, 0, 0, 0.23)',
                padding: '8px 14px'
              }}
            >
              <input
                aria-label='Time'
                type='time'
                onChange={e => handleTimeChange(e, setSelectedTimeRangeStart)}
                value={selectedTimeRangeStart || ''}
                style={{ width: '100%', height: '100%', border: 'none', outline: 'none' }}
              />
            </div>
            {showErrors && getErrorMessage('timeRange.start') && (
              <FormHelperText error>{getErrorMessage('timeRange.start')}</FormHelperText>
            )}
          </Grid>
          <Grid item xs={12} md={5}>
            <div
              style={{
                width: '100%',
                height: '56px',
                borderRadius: '8px',
                border:
                  showErrors && getErrorMessage('timeRange.end')
                    ? `1px solid ${theme.palette.error.main}`
                    : '1px solid rgba(0, 0, 0, 0.23)',
                padding: '8px 14px'
              }}
            >
              <input
                aria-label='Time'
                type='time'
                onChange={e => handleTimeChange(e, setSelectedTimeRangeEnd)}
                value={selectedTimeRangeEnd || ''}
                style={{ width: '100%', height: '100%', border: 'none', outline: 'none' }}
              />
            </div>
            {showErrors && getErrorMessage('timeRange.end') && (
              <FormHelperText error>{getErrorMessage('timeRange.end')}</FormHelperText>
            )}
          </Grid>
        </Grid>

        {/* {console.log('Rendering SequenceBox with followUps:', followUps)} */}
        <Box sx={{ mb: 0, position: 'relative', mt: 10, borderTop: '1px solid #EEEEEE', pt: 4 }}>
          <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={2}>
            Follow-up Schedule
          </Typography>
          <SequenceBox>
            {Array.isArray(followUps) && followUps.length > 0 ? (
              followUps.map((followUp: FollowUp, index: number) => (
                <React.Fragment key={index}>
                  {/* {console.log('Rendering followUp item:', followUp, 'at index:', index)} */}
                  {index === 0 ? (
                    <Typography
                      variant='body2'
                      sx={{
                        color: theme.palette.primary.black,
                        fontSize: 16,
                        fontWeight: 600,
                        pr: 2,
                        textAlign: 'left'
                      }}
                    >
                      <EmailIcon /> Initial Email
                    </Typography>
                  ) : (
                    <>
                      <Box sx={{ display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', pt: 4 }}>
                        <Typography variant='body2' sx={{ mr: 1, color: theme.palette.text.primary }}>
                          Follow up in
                        </Typography>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                          <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                          <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                          <ArrowForwardIcon sx={{ color: theme.palette.primary.main }} />
                        </div>
                      </Box>
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <DaySelect
                          key={index}
                          value={followUp.daysAfter}
                          onChange={handleDayChange(index)}
                          displayEmpty
                          sx={{ border: 'none' }}
                          error={showErrors && !!getErrorMessage(`followups[${index}].daysAfter`)}
                        >
                          {[0, 1, 2, 3, 4, 5, 6, 7].map(day => (
                            <MenuItem
                              key={day}
                              value={day}
                              sx={{
                                backgroundColor: theme.palette.common.white,
                                color: theme.palette.primary.main,
                                '&:hover': {
                                  backgroundColor: theme.palette.action.hover
                                },
                                '&.Mui-selected': {
                                  backgroundColor: theme.palette.primary.main,
                                  color: theme.palette.common.white,
                                  '&:hover': {
                                    backgroundColor: theme.palette.primary.dark
                                  }
                                }
                              }}
                            >
                              {day}
                            </MenuItem>
                          ))}
                        </DaySelect>
                      </motion.div>
                      <Typography
                        variant='body2'
                        sx={{ color: theme.palette.primary.black, fontSize: 16, fontWeight: 600, pr: 2 }}
                      >
                        days
                      </Typography>
                    </>
                  )}
                  {index === followUps.length - 1 && (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {followUps.length > 1 && (
                        <Button
                          onClick={handleRemoveLastFollowUp}
                          variant='contained'
                          sx={{
                            minWidth: '40px',
                            width: '40px',
                            height: '40px',
                            p: 0,
                            background: 'none',
                            color: theme.palette.primary.white,
                            bgcolor: theme.palette.primary.main,
                            borderRadius: '50%',
                            '&:hover': {
                              bgcolor: theme.palette.primary.dark
                            }
                          }}
                        >
                          <RemoveIcon fontSize='medium' />
                        </Button>
                      )}
                      {followUps.length < 4 && (
                        <Button
                          onClick={handleAddFollowUp}
                          variant='contained'
                          sx={{
                            minWidth: '40px',
                            width: '40px',
                            height: '40px',
                            p: 0,
                            background: 'none',
                            color: theme.palette.primary.white,
                            bgcolor: theme.palette.primary.main,
                            borderRadius: '50%',
                            '&:hover': {
                              bgcolor: theme.palette.primary.dark
                            }
                          }}
                        >
                          <AddIcon fontSize='medium' />
                        </Button>
                      )}
                    </Box>
                  )}
                </React.Fragment>
              ))
            ) : (
              // Fallback UI when followUps is empty
              <Typography variant='body2' sx={{ color: theme.palette.text.secondary }}>
                No follow-ups configured
              </Typography>
            )}
          </SequenceBox>
        </Box>

        {/* <Box sx={{ position: 'relative', mb: 2 }}> */}
        {/* <Tooltip title='Coming Soon' arrow>
            <FormControlLabel
              control={<Checkbox disabled checked={false} color='primary' />}
              label='Exclude selected leads'
              sx={{ filter: 'blur(2px)', opacity: 0.6 }}
            />
          </Tooltip> */}
        {/* <ComingSoonOverlay message='Coming Soon' /> */}
        {/* </Box> */}
      </Box>
    </motion.div>
  )
})

EditStep3.displayName = 'EditStep3'
export default EditStep3
