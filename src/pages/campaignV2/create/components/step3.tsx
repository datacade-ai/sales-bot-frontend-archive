import React, { useState, useEffect, useRef } from 'react'
import {
  Box,
  Paper,
  Typography,
  TextField,
  Grid,
  Chip,
  Button,
  IconButton,
  FormControl,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Tooltip,
  SelectChangeEvent,
  Popover,
  List,
  ListItem,
  ListItemButton,
  InputAdornment
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { motion, AnimatePresence } from 'framer-motion'
import { IoAdd, IoClose, IoTimeOutline } from 'react-icons/io5'
import { styled } from '@mui/material/styles'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule'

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

const FollowUpSequence: React.FC = () => {
  const [followUps, setFollowUps] = useState<FollowUp[]>([
    {
      days: 0,
      daysAfter: 0
    },
    {
      days: 0,
      daysAfter: 0
    },
    {
      days: 0,
      daysAfter: 0
    }
  ])
  const theme = useTheme()

  const handleAddFollowUp = () => {
    setFollowUps([
      ...followUps,
      {
        days: 0,
        daysAfter: 0
      }
    ])
  }

  const handleRemoveLastFollowUp = () => {
    if (followUps.length > 1) {
      setFollowUps(followUps.slice(0, -1))
    }
  }

  const handleDayChange = (index: number) => (event: SelectChangeEvent<unknown>) => {
    const newFollowUps = [...followUps]
    newFollowUps[index].days = event.target.value as number
    setFollowUps(newFollowUps)
  }

  return (
    <Box bgcolor={'#F4EFF9'} borderRadius={'12px'} p={3}>
      <div
        style={{
          borderBottom: '1px solid #EEEEEE',
          paddingBottom: 10,
          paddingTop: 5,
          textAlign: 'left'
        }}
      >
        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
          Set your Frequency
        </Typography>
      </div>
      <SequenceBox>
        <Button
          variant='outlined'
          sx={{
            borderRadius: 50,
            borderColor: theme.palette.primary.main,
            color: theme.palette.primary.main,
            backgroundColor: 'white',
            '&:hover': {
              backgroundColor: 'white',
              borderColor: theme.palette.primary.main
            }
          }}
        >
          Start Emailing
        </Button>
        {followUps.map((followUp, index) => (
          <React.Fragment key={index}>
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
            <DaySelect value={followUp.days} onChange={handleDayChange(index)} displayEmpty>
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
            <Typography
              variant='body2'
              sx={{ color: theme.palette.primary.black, fontSize: 16, fontWeight: 600, pr: 2 }}
            >
              days
            </Typography>
          </React.Fragment>
        ))}
      </SequenceBox>
      <Box
        sx={{
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
          pl: 6,
          py: 4,
          display: 'flex',
          gap: 2,
          bgcolor: theme.palette.primary.bodyBg
        }}
      >
        <Button
          variant='contained'
          onClick={handleAddFollowUp}
          sx={{
            background: 'none',
            backgroundColor: theme.palette.primary.main,
            borderRadius: 50,
            // backgroundColor: 'red !important',
            color: 'white',
            '&:hover': {
              backgroundColor: theme.palette.primary.dark
            }
          }}
        >
          Add Another Follow up
        </Button>
        <Button
          variant='outlined'
          onClick={handleRemoveLastFollowUp}
          disabled={followUps.length <= 1}
          sx={{
            borderColor: theme.palette.primary.main,
            color: theme.palette.primary.main,
            backgroundColor: theme.palette.primary.white,
            borderRadius: 50,
            '&:hover': {
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.primary.white
            }
          }}
        >
          Remove Last Follow up
        </Button>
      </Box>
    </Box>
  )
}

const Step3: React.FC<Step3Props> = ({ campaignData, onUpdate }) => {
  const theme = useTheme()
  const [selectedDays, setSelectedDays] = useState<string[]>(
    campaignData.campaignSettings?.dayOfWeek || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
  )
  const [includeHolidays, setIncludeHolidays] = useState(campaignData.campaignSettings?.includeHolidays || false)
  const [selectedTimeRangeStart, setSelectedTimeRangeStart] = useState<Date | null>(
    campaignData.campaignSettings?.timeRangeStart
      ? new Date(`1970-01-01T${campaignData.campaignSettings.timeRangeStart}:00`)
      : null
  )
  const [selectedTimeRangeEnd, setSelectedTimeRangeEnd] = useState<Date | null>(
    campaignData.campaignSettings?.timeRangeEnd
      ? new Date(`1970-01-01T${campaignData.campaignSettings.timeRangeEnd}:00`)
      : null
  )
  const [purpose, setPurpose] = useState<string>(campaignData.campaignDetails?.purpose || '')

  const [followUps, setFollowUps] = useState<FollowUp[]>([
    { days: 0, daysAfter: 0 },
    { days: 0, daysAfter: 0 },
    { days: 0, daysAfter: 0 }
  ])

  useEffect(() => {
    onUpdate({
      campaignSettings: {
        dayOfWeek: selectedDays,
        allowSendingFrom: selectedTimeRangeStart ? selectedTimeRangeStart.toTimeString().slice(0, 5) : '',
        allowSendingTo: selectedTimeRangeEnd ? selectedTimeRangeEnd.toTimeString().slice(0, 5) : '',
        includeHolidays: includeHolidays,
        followups: followUps.map((followUp, index) => ({
          order: index + 1,
          daysAfter: followUp.days
        }))
      },
      campaignDetails: {
        purpose: purpose
      }
    })
  }, [selectedDays, selectedTimeRangeStart, selectedTimeRangeEnd, includeHolidays, purpose])

  const handleDayToggle = (day: string) => {
    setSelectedDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]))
  }

  const handleTimeRangeStartChange = (date: Date | null) => {
    setSelectedTimeRangeStart(date)
  }

  const handleTimeRangeEndChange = (date: Date | null) => {
    setSelectedTimeRangeEnd(date)
  }

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <Typography variant='h6' sx={{ mb: 2, color: theme.palette.primary.main, fontWeight: 'bold' }}>
      {children}
    </Typography>
  )

  const DigitalClock = ({
    value,
    onChange,
    label
  }: {
    value: Date | null
    onChange: (date: Date | null) => void
    label: string
  }) => {
    const theme = useTheme()
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
    const [tempHours, setTempHours] = useState<string>(value ? value.getHours().toString().padStart(2, '0') : '00')
    const [tempMinutes, setTempMinutes] = useState<string>(
      value ? value.getMinutes().toString().padStart(2, '0') : '00'
    )
    const [tempSeconds, setTempSeconds] = useState<string>(
      value ? value.getSeconds().toString().padStart(2, '0') : '00'
    )
    const [tempPeriod, setTempPeriod] = useState<'AM' | 'PM'>(value && value.getHours() >= 12 ? 'PM' : 'AM')

    useEffect(() => {
      if (value) {
        const hours = value.getHours()
        setTempHours(hours === 0 ? '12' : (hours > 12 ? (hours - 12).toString() : hours.toString()).padStart(2, '0'))
        setTempMinutes(value.getMinutes().toString().padStart(2, '0'))
        setTempSeconds(value.getSeconds().toString().padStart(2, '0'))
        setTempPeriod(hours >= 12 ? 'PM' : 'AM')
      }
    }, [value])

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
      setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
      setAnchorEl(null)
    }

    const handleApply = () => {
      let hours = parseInt(tempHours)
      if (tempPeriod === 'PM' && hours !== 12) {
        hours += 12
      } else if (tempPeriod === 'AM' && hours === 12) {
        hours = 0
      }
      const newDate = new Date()
      newDate.setHours(hours, parseInt(tempMinutes), parseInt(tempSeconds))
      onChange(newDate)
      handleClose()
    }

    const open = Boolean(anchorEl)

    const TimeColumn = ({
      value,
      onChange,
      max
    }: {
      value: string
      onChange: (value: string) => void
      max: number
    }) => {
      const listRef = useRef<HTMLUListElement>(null)

      useEffect(() => {
        if (listRef.current) {
          const selectedItem = listRef.current.querySelector('.Mui-selected')
          if (selectedItem) {
            selectedItem.scrollIntoView({ block: 'center', behavior: 'auto' })
          }
        }
      }, [value])

      return (
        <List
          ref={listRef}
          sx={{ width: 60, height: 120, overflowY: 'auto', '&::-webkit-scrollbar': { display: 'none' } }}
        >
          {Array.from({ length: max + 1 }, (_, i) => i.toString().padStart(2, '0')).map(num => (
            <ListItem key={num} disablePadding>
              <ListItemButton
                selected={num === value}
                onClick={() => onChange(num)}
                sx={{
                  justifyContent: 'center',
                  backgroundColor: num === value ? theme.palette.primary.main : 'transparent',
                  '&.Mui-selected': {
                    backgroundColor: theme.palette.primary.main,
                    borderRadius: '20%'
                  },
                  '&.Mui-selected:hover': {
                    color: `${theme.palette.primary.main} !important`
                  },
                  '&:hover': {
                    backgroundColor: num === value ? theme.palette.primary.main : 'rgba(0, 0, 0, 0.04)'
                    // backgroundColor: num === value ? theme.palette.primary.main : 'red'
                  }
                }}
              >
                <Typography
                  variant='body1'
                  sx={{
                    color: num === value ? 'white' : 'text.secondary'
                  }}
                >
                  {num}
                </Typography>
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )
    }

    const displayTime = `${tempHours}:${tempMinutes}:${tempSeconds} ${tempPeriod}`

    return (
      <Box>
        <Typography variant='subtitle2' sx={{ mb: 1, color: 'text.secondary' }}>
          {label}
        </Typography>
        <TextField
          fullWidth
          placeholder='E.g 7:00 PM'
          value={displayTime}
          onClick={handleClick}
          InputProps={{
            endAdornment: <IoTimeOutline />,
            readOnly: true
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px'
            },
            '& .MuiInputBase-input': {
              color: 'black'
            }
          }}
        />
        <Popover
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left'
          }}
          PaperProps={{
            sx: {
              borderRadius: '12px',
              boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
              backgroundColor: 'white'
            }
          }}
        >
          <Box sx={{ p: 3, width: 300 }}>
            <Typography variant='h6' sx={{ mb: 2, color: theme.palette.text.primary }}>
              Set time
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2 }}>
              <TimeColumn value={tempHours} onChange={setTempHours} max={12} />
              <Typography variant='h4' sx={{ pt: 2, mx: 1, color: theme.palette.primary.main }}>
                :
              </Typography>
              <TimeColumn value={tempMinutes} onChange={setTempMinutes} max={59} />
              <Typography variant='h4' sx={{ pt: 2, mx: 1, color: theme.palette.primary.main }}>
                :
              </Typography>
              <TimeColumn value={tempSeconds} onChange={setTempSeconds} max={59} />
              <Box sx={{ ml: 2, display: 'flex', flexDirection: 'column' }}>
                {['AM', 'PM'].map(period => (
                  <Button
                    key={period}
                    onClick={() => setTempPeriod(period as 'AM' | 'PM')}
                    sx={{
                      color: tempPeriod === period ? theme.palette.primary.main : 'text.secondary',
                      '&:hover': {
                        backgroundColor: 'transparent'
                      }
                    }}
                  >
                    {period}
                  </Button>
                ))}
              </Box>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                onClick={handleClose}
                variant='outlined'
                sx={{
                  background: 'none',
                  bgcolor: theme.palette.primary.white,
                  borderRadius: 50,
                  fontSize: 15,
                  fontWeight: 400,
                  color: theme.palette.primary.main,

                  '&:hover': {
                    bgcolor: theme.palette.primary.main,
                    color: theme.palette.primary.white
                  },
                  textTransform: 'none'
                  // borderRadius: '20px'
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleApply}
                variant='contained'
                sx={{
                  background: 'none',
                  bgcolor: theme.palette.primary.main,
                  borderRadius: 50,
                  fontSize: 15,
                  fontWeight: 400,
                  color: theme.palette.primary.white,

                  '&:hover': {
                    bgcolor: theme.palette.primary.dark
                  },
                  textTransform: 'none'
                  // borderRadius: '20px'
                }}
              >
                Apply
              </Button>
            </Box>
          </Box>
        </Popover>
      </Box>
    )
  }

  const handleAddFollowUp = () => {
    if (followUps.length < 4) {
      setFollowUps([...followUps, { days: 0, daysAfter: 0 }])
    }
  }

  const handleRemoveLastFollowUp = () => {
    if (followUps.length > 1) {
      setFollowUps(followUps.slice(0, -1))
    }
  }

  const handleDayChange = (index: number) => (event: SelectChangeEvent<unknown>) => {
    const newFollowUps = [...followUps]
    const newDays = event.target.value as number
    newFollowUps[index] = { days: newDays, daysAfter: newDays }
    setFollowUps(newFollowUps)
    onUpdate({
      campaignSettings: {
        ...campaignData.campaignSettings,
        followups: newFollowUps
      }
    })
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Box sx={{ mb: 5, width: '95%', mx: 'auto' }}>
        <div
          style={{
            borderBottom: '1px solid #EEEEEE',
            paddingBottom: 20,
            paddingTop: 20,
            textAlign: 'left'
          }}
        >
          <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
            Campaign Settings
          </Typography>
          <Typography color={'primary.black'}>Customize your campaign settings</Typography>
        </div>
        {/* <SectionTitle> Campaign Purpose</SectionTitle>
         */}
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
          label='Campaign Purpose'
          value={purpose}
          onChange={e => setPurpose(e.target.value)}
          multiline
          rows={4}
          sx={{ mb: 4 }}
        />

        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={5}>
          Select the days of the week for your campaign schedule
        </Typography>

        <Grid container spacing={1} sx={{ mb: 3 }}>
          {daysOfWeek.map(day => (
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
                    borderColor: selectedDays.includes(day.value) ? theme.palette.primary.main : '#e3e3e3',
                    color: selectedDays.includes(day.value) ? theme.palette.primary.white : '#344054',
                    backgroundColor: selectedDays.includes(day.value)
                      ? theme.palette.primary.main
                      : theme.palette.primary.white,
                    '&:hover': {
                      backgroundColor: selectedDays.includes(day.value)
                        ? theme.palette.primary.main
                        : theme.palette.primary.white,
                      color: selectedDays.includes(day.value)
                        ? theme.palette.primary.white
                        : theme.palette.primary.main,
                      border: `2px solid ${theme.palette.primary.main}`
                    },
                    '& .MuiChip-label': {
                      padding: 0
                    },
                    boxShadow: selectedDays.includes(day.value) ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
                  }}
                />
              </motion.div>
            </Grid>
          ))}
        </Grid>

        <div style={{ borderTop: '1px solid #EEEEEE', paddingTop: 20, paddingBottom: 20 }}></div>
        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={2}>
          Select time ranges:
        </Typography>
        <Grid container spacing={2} sx={{ mb: 3, alignItems: '' }}>
          <Grid item xs={12} md={5}>
            <DigitalClock
              value={selectedTimeRangeStart}
              onChange={newValue => setSelectedTimeRangeStart(newValue)}
              label='Start Time'
            />
          </Grid>
          {/* <Grid item xs={12} md={2}>
            <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} textAlign={'center'}>
              To
            </Typography>
          </Grid> */}
          <Grid item xs={12} md={5}>
            <DigitalClock
              value={selectedTimeRangeEnd}
              onChange={newValue => setSelectedTimeRangeEnd(newValue)}
              label='End Time'
            />
          </Grid>
        </Grid>

        <Box sx={{ mb: 0, position: 'relative', mt: 10, borderTop: '1px solid #EEEEEE', pt: 4 }}>
          <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={2}>
            Follow-up Schedule
          </Typography>
          <SequenceBox>
            {followUps.map((followUp, index) => (
              <React.Fragment key={index}>
                {index > 0 && (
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
                )}
                <DaySelect value={followUp.days} onChange={handleDayChange(index)} displayEmpty sx={{ border: 'none' }}>
                  {[0, 1, 2, 3, 4, 5, 6, 7].map(day => (
                    <MenuItem
                      key={day}
                      value={day}
                      sx={{
                        // borderRadius: 50,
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
                <Typography
                  variant='body2'
                  sx={{ color: theme.palette.primary.black, fontSize: 16, fontWeight: 600, pr: 2 }}
                >
                  days
                </Typography>
              </React.Fragment>
            ))}
          </SequenceBox>
          {followUps.length < 4 && (
            <Button
              startIcon={<IoAdd />}
              onClick={handleAddFollowUp}
              variant='contained'
              // color='primary'
              sx={{
                fontSize: 16,
                pt: 1.5,
                mt: 2,
                background: 'none',
                color: theme.palette.primary.white,
                bgcolor: theme.palette.primary.main,
                borderRadius: 50
              }}
            >
              Add Follow-up
            </Button>
          )}
          {followUps.length > 1 && (
            <Button
              onClick={handleRemoveLastFollowUp}
              variant='contained'
              sx={{
                textAlign: 'center',
                pt: 1.5,
                fontSize: 16,
                mt: 2,
                ml: 2,
                background: 'none',
                color: theme.palette.primary.white,
                bgcolor: theme.palette.primary.main,
                borderRadius: 50
              }}
            >
              Remove Last Follow-up
            </Button>
          )}
        </Box>

        <Box sx={{ position: 'relative', mb: 2 }}>
          <Tooltip title='Coming Soon' arrow>
            <FormControlLabel
              control={<Checkbox disabled checked={false} color='primary' />}
              label='Exclude selected leads'
              sx={{ filter: 'blur(2px)', opacity: 0.6 }}
            />
          </Tooltip>
          {/* <ComingSoonOverlay message='Coming Soon' /> */}
        </Box>
      </Box>
    </motion.div>
  )
}

export default Step3
