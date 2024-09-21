import React from 'react'
import { useScheduledContext } from 'src/context/PendingApproval/ScheduledContext'
import { format, isValid } from 'date-fns'
import { Box, Button, Card, CardContent, Chip, Grid, Typography, Container } from '@mui/material'
import { RefreshCw, Mail } from 'lucide-react'
import { motion } from 'framer-motion'

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return isValid(date) ? format(date, 'MMM d, yyyy HH:mm') : 'Invalid date'
}

const ScheduledMessagesList: React.FC = () => {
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
    <Container maxWidth='lg'>
      <Box display='flex' justifyContent='space-between' alignItems='center' mb={3}>
        <Typography variant='h4' component='h1' sx={{ color: '#4a5568' }}>
          Scheduled Messages
        </Typography>
        <Button
          variant='contained'
          startIcon={<RefreshCw size={14} />}
          onClick={refreshScheduledMessages}
          sx={{
            bgcolor: '#7c3aed',
            '&:hover': { bgcolor: '#6d28d9' },
            fontSize: '0.875rem',
            py: 1,
            px: 2
          }}
        >
          Refresh Messages
        </Button>
      </Box>
      {scheduledMessages.length === 0 ? (
        <Typography align='center' py={4}>
          No scheduled messages found.
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {scheduledMessages.map((message, index) => (
            <Grid item xs={12} key={message.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card elevation={1} sx={{ bgcolor: '#fff', borderRadius: 2 }}>
                  <CardContent>
                    <Box display='flex' justifyContent='space-between' mb={2}>
                      <Box>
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
                        <Box display='flex' alignItems='center' mb={2}>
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
                      <Box>
                        <Box display='flex' alignItems='center' justifyContent='flex-end' mb={1}>
                          <Typography variant='body2' color='textSecondary' mr={1}>
                            Status:
                          </Typography>
                          <Chip label={message.status} size='small' sx={{ bgcolor: '#f59e0b', color: '#fff' }} />
                        </Box>
                        <Box display='flex' alignItems='center' justifyContent='flex-end'>
                          <Typography variant='body2' color='textSecondary' mr={1}>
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
                    </Box>
                    <Typography variant='body2' color='textSecondary' mb={0.5}>
                      Message:
                    </Typography>
                    <Typography
                      variant='body2'
                      sx={{
                        bgcolor: '#f7fafc',
                        p: 2,
                        borderRadius: 1,
                        height: '200px',
                        overflow: 'auto',
                        color: '#4a5568'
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
  )
}

export default ScheduledMessagesList
