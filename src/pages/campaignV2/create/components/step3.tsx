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
  daysAfter: number
  order: number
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

const Step3 = forwardRef<{ validateForm: () => boolean; updateFields: (data: any) => void }, Step3Props>(
  ({ campaignData, onUpdate }, ref) => {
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
      const savedFollowUps = campaignData.campaignSettings?.followups;
      const defaultFollowUps = [
        { daysAfter: 0, order: 0 }, // Initial email
        { daysAfter: 2, order: 1 }, // First follow-up
        { daysAfter: 4, order: 2 }  // Second follow-up
      ];

      // Use saved followUps if they exist, otherwise use defaults
      const initialFollowUps = Array.isArray(savedFollowUps) && savedFollowUps.length >= 2 
        ? savedFollowUps 
        : defaultFollowUps;

      // Immediately update campaign data with initial values
      setTimeout(() => {
        onUpdate({
          campaignSettings: {
            ...campaignData.campaignSettings,
            followups: initialFollowUps
          }
        });
      }, 0);

      return initialFollowUps;
    });

    console.log('Initialized followUps:', followUps)

    useEffect(() => {
      setSelectedTimeRangeStart(campaignData.campaignSettings?.allowSendingFrom || '')
      setSelectedTimeRangeEnd(campaignData.campaignSettings?.allowSendingTo || '')
    }, [campaignData.campaignSettings?.allowSendingFrom, campaignData.campaignSettings?.allowSendingTo])

    const errorRef = useRef<HTMLDivElement>(null)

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
          followups: followUps
        }

        const validationErrors = validateStep3(validationData)
        setErrors(validationErrors)
        setShowErrors(true)

        console.log('Step3 Validation Data:', validationData)
        console.log('Step3 Validation Errors:', validationErrors)

        return validationErrors.length > 0
      },
      updateFields: (data: any) => {
        if (!data) return

        // Update time range
        if (data.campaignSettings) {
          setSelectedTimeRangeStart(data.campaignSettings.allowSendingFrom || '')
          setSelectedTimeRangeEnd(data.campaignSettings.allowSendingTo || '')
          setSelectedDays(data.campaignSettings.dayOfWeek || [])
          setFollowUps(data.campaignSettings.followups || [])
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
            followups: data.campaignSettings?.followups || []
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

    const handleAddFollowUp = () => {
      const newFollowUps = [
        ...followUps,
        { daysAfter: 2, order: followUps.length }
      ]
      setFollowUps(newFollowUps)
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          followups: newFollowUps
        }
      })
      if (typeof campaignData.campaignSettings.followupsCount === 'number') {
        onUpdate({
          campaignSettings: {
            ...campaignData.campaignSettings,
            followups: newFollowUps,
            followupsCount: newFollowUps.length
          }
        })
      }
    }

    const handleRemoveLastFollowUp = () => {
      if (followUps.length > 2) {
        const newFollowUps = followUps.slice(0, -1)
        setFollowUps(newFollowUps)
        onUpdate({
          campaignSettings: {
            ...campaignData.campaignSettings,
            followups: newFollowUps,
            followupsCount: newFollowUps.length
          }
        })
      }
    }

    const handlePurposeChange = (value: string) => {
      onUpdate({
        campaignDetails: {
          ...campaignData.campaignDetails,
          purpose: value
        }
      })
    }

    const handleFollowupChange = (index: number, field: 'daysAfter', value: number) => {
      const newFollowUps = [...followUps]
      newFollowUps[index] = {
        ...newFollowUps[index],
        [field]: value
      }

      setFollowUps(newFollowUps)
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          followups: newFollowUps
        }
      })
    }

    // Add this useEffect to ensure campaign data is updated when component mounts
    useEffect(() => {
      if (followUps.length > 0) {
        onUpdate({
          campaignSettings: {
            ...campaignData.campaignSettings,
            followups: followUps
          }
        });
      }
    }, []); // Empty dependency array to run only once on mount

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

        {/* <Typography
          fontSize={18}
          sx={{ pb: 2, borderTop: '1px solid #EEEEEE', pt: 4 }}
          fontWeight={'500'}
          color={'primary.black'}
        >
          Campaign Purpose
        </Typography>
        <TextField
          fullWidth
          label='Campaign Purpose'
          multiline
          rows={4}
          value={campaignData.campaignDetails?.purpose || ''}
          onChange={e => handlePurposeChange(e.target.value)}
          error={showErrors && !!getErrorMessage('purpose')}
          helperText={showErrors && getErrorMessage('purpose')}
          sx={{
            mb: 4,
            '& .MuiInputBase-root.MuiOutlinedInput-root': {
              borderRadius: '12px',
              color: theme.palette.primary.black,
              fontWeight: 500
            }
          }}
        /> */}

        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mt={10} mb={5}>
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
                  width: '100%',
                  height: '100%',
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
                          onChange={e => handleFollowupChange(index, 'daysAfter', e.target.value as number)}
                          displayEmpty
                          sx={{ border: 'none' }}
                          error={showErrors && !!getErrorMessage(`followups[${index}].daysAfter`)}
                        >
                          {[1, 2, 3, 4, 5, 6, 7].map(day => (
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
      </>
    )
  }
)

Step3.displayName = 'Step3'
export default Step3
