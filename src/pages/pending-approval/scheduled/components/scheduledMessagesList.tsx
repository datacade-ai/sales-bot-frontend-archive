import React from 'react'
import { useScheduledContext } from 'src/context/PendingApproval/ScheduledContext'
import { format, isValid, parse } from 'date-fns'
import { Box, Button, Card, CardContent, Chip, Grid, Typography, Container } from '@mui/material'
import { RefreshCw, Mail } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTheme } from '@mui/material/styles'

const formatDate = (dateString: string) => {
  if (!dateString) return 'No date provided'

  // Check if the dateString is in HH:mm:ss format
  const timeRegex = /^(\d{2}):(\d{2}):(\d{2})$/
  const match = dateString.match(timeRegex)

  let date
  if (match) {
    // If it's just a time, create a date object for today with this time
    const [_, hours, minutes, seconds] = match
    date = new Date()
    date.setHours(parseInt(hours, 10), parseInt(minutes, 10), parseInt(seconds, 10))
  } else {
    // If it's not in HH:mm:ss format, try to parse it as a full date
    date = new Date(dateString)
  }

  if (!isValid(date)) {
    console.error(`Invalid date: ${dateString}`)
    return 'Invalid date'
  }
  return format(date, 'MMM d, yyyy HH:mm')
}

const ScheduledMessagesList: React.FC = () => {
  const theme = useTheme()
  const { scheduledMessages, loading, error, refreshScheduledMessages } = useScheduledContext()

  if (loading) {
    return (
      <Typography align='center' py={4}>
        Loading scheduled messages...
      </Typography>
    )
  }

  if (error) {
    return (
      <Box textAlign='center' py={4}>
        <Typography color='error' mb={2}>
          Error: {error.message}
        </Typography>
        <Button variant='contained' startIcon={<RefreshCw size={16} />} onClick={refreshScheduledMessages}>
          Retry
        </Button>
      </Box>
    )
  }

  return (
    <>
      <Container maxWidth='xl'>
        <Box
          style={{
            // marginBottom: '25px',
            width: '100%',
            paddingTop: '25px',
            paddingBottom: '25px',
            borderBottom: '1px solid #EEEEEE',
            paddingLeft: '35px'
          }}
          display='flex'
          justifyContent='space-between'
          alignItems='center'
          mb={3}
        >
          <Grid container>
            <Grid display='flex' alignItems='center' justifyContent='space-between' item xs={12} md={6} lg={12}>
              <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600} sx={{}}>
                Primed & Ready to Go! 📤
              </Typography>
              <Button
                size='large'
                variant='contained'
                startIcon={<RefreshCw size={14} />}
                onClick={refreshScheduledMessages}
                sx={{
                  bgcolor: '#7c3aed',
                  '&:hover': { bgcolor: '#6d28d9' },
                  fontSize: '0.875rem',
                  py: 1,
                  borderRadius: '50px',
                  // px: 2,
                  // width: '100%', // Full width for smaller screens
                  textAlign: 'center'
                }}
              >
                Refresh Messages
              </Button>
            </Grid>
          </Grid>
        </Box>
        {scheduledMessages.length === 0 ? (
          <Typography align='center' py={4}>
            No scheduled messages found.
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {scheduledMessages.map((message, index) => (
              <Grid item xs={12} sm={12} md={12} key={message.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card
                    elevation={1}
                    sx={{
                      bgcolor:
                        theme.palette.mode !== 'dark' ? theme.palette.primary.white : theme.palette.background.paper,
                      borderRadius: 2,
                      boxShadow:
                        '0px 11px 20px -1px rgba(50, 71, 92, 0.2), 0px 1px 1px 0px rgba(50, 71, 92, 0.14), 0px 1px 3px 0px rgba(50, 71, 92, 0.12)'
                    }}
                  >
                    <CardContent>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Box display='flex' flexDirection='column' alignItems='flex-start'>
                            <Box display='flex' alignItems='center' mb={2}>
                              <Typography variant='body2' color='textSecondary' mr={1} minWidth='60px'>
                                To:
                              </Typography>
                              <Chip
                                label={message.to.toUpperCase()}
                                variant='outlined'
                                color='primary'
                                size='small'
                                sx={{
                                  height: '24px',
                                  '& .MuiChip-label': {
                                    fontSize: '0.75rem',
                                    padding: '0 8px'
                                  }
                                }}
                              />
                            </Box>
                            <Box display='flex' alignItems='center' mb={1}>
                              <Typography variant='body2' color='textSecondary' mr={1} minWidth='60px'>
                                Subject:
                              </Typography>
                              <Chip
                                label={message.generatedMessage.subject.toUpperCase()}
                                variant='outlined'
                                color='primary'
                                size='small'
                                sx={{
                                  height: '24px',
                                  '& .MuiChip-label': {
                                    fontSize: '0.75rem',
                                    padding: '0 8px'
                                  }
                                }}
                              />
                            </Box>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Box display='flex' flexDirection='column' alignItems='flex-end'>
                            <Box display='flex' alignItems='flex-start' justifyContent='flex-end' mb={1}>
                              <Typography variant='body2' color='primary' mr={3}>
                                Status:
                              </Typography>
                              <Chip
                                label={message.status}
                                size='small'
                                sx={{ bgcolor: '#f59e0b', color: '#fff', mb: '8px' }}
                              />
                            </Box>
                            <Box display='flex' alignItems='flex-start' justifyContent='flex-end'>
                              <Typography variant='body2' color='textSecondary' mr={3}>
                                Sending window:
                              </Typography>
                              <Chip
                                label={`${formatDate(message.sendingFrom)} - ${formatDate(message.sendingTo)}`}
                                variant='outlined'
                                color='primary'
                                size='small'
                                sx={{
                                  height: '24px',
                                  '& .MuiChip-label': {
                                    fontSize: '0.75rem',
                                    padding: '0 8px'
                                  }
                                }}
                              />
                            </Box>
                          </Box>
                        </Grid>
                      </Grid>
                      <Typography variant='body2' color='textSecondary' mb={1}>
                        Message:
                      </Typography>
                      <Typography
                        variant='body2'
                        sx={{
                          bgcolor:
                            theme.palette.mode !== 'dark'
                              ? theme.palette.primary.white
                              : theme.palette.background.paper,
                          color: theme.palette.primary.black,
                          p: 2,
                          borderRadius: 1,
                          height: '200px',
                          overflow: 'auto'
                          // color: 'primary'
                        }}
                        dangerouslySetInnerHTML={{ __html: message.generatedMessage.body }}
                      />
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </>
  )
}

export default ScheduledMessagesList
