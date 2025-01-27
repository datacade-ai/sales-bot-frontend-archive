import React, { ReactNode, useRef, useState, forwardRef, useImperativeHandle, useEffect, useCallback } from 'react'
import { Typography, Box, useTheme, TextField, Button, Slider, Alert, FormHelperText } from '@mui/material'
import { motion } from 'framer-motion'
import { Step5Validation, validateStep5, ValidationError } from 'src/utils/formValidation'
import { getMailboxes, Mailbox } from 'src/services/mailbox/mailbox.service'
import { MailboxProvider, useMailbox } from 'src/context/mailbox/MailboxContext'
import MailboxDataGrid from 'src/pages/mailbox/components/MailboxDatagrid'
import LinkedInDataGrid from 'src/pages/linkedin/components/linkedinDatagrid'
import LinkedInAccountSelector from './LinkedInAccountSelector'

interface SectionTitleProps {
  children: ReactNode
}

interface Step5Props {
  campaignData: any

  onUpdate: (data: Partial<any>) => void
  campaignMailboxes: any[]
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
  ({ campaignData, onUpdate, campaignMailboxes }, ref) => {
    const theme = useTheme()
    const topRef = useRef<HTMLDivElement>(null)
    const [errors, setErrors] = useState<ValidationError[]>([])
    const [showErrors, setShowErrors] = useState(false)
    const [campaignName, setCampaignName] = useState(campaignData.campaign?.name || '')
    const [numberOfLeads, setNumberOfLeads] = useState<number>(campaignData.campaignDetails?.leadsPerDay || 25)
    const [leadsInputValue, setLeadsInputValue] = useState<string>(numberOfLeads.toString())
    const [selectedMailboxes, setSelectedMailboxes] = useState<Mailbox[]>([])
    const [previousMailboxes, setPreviousMailboxes] = useState<any[]>(campaignMailboxes)
    const [fetchedMailboxes, setFetchedMailboxes] = useState<any[]>([])
    const [selectedLinkedInAccounts, setSelectedLinkedInAccounts] = useState<number[]>([])

    useEffect(() => {
      const fetchMailboxes = async () => {
        if (window.location.pathname.includes('/edit/')) {
          try {
            const mailboxes = await getMailboxes()
            setFetchedMailboxes(mailboxes)
            console.log('mailboxes', mailboxes)
          } catch (error) {
            console.error('Error fetching mailboxes:', error)
          }
        }
      }

      fetchMailboxes()
    }, [])

    useEffect(() => {
      const mailboxes = selectedMailboxes.map(m => m.id)
      campaignData.campaignMailboxes = mailboxes
      console.log('selectedMailboxes', selectedMailboxes)
    }, [selectedMailboxes])

    useEffect(() => {
      onUpdate({
        campaignLinkedinAccounts: selectedLinkedInAccounts
      })
    }, [selectedLinkedInAccounts, onUpdate])

    const validateForm = (): boolean => {
      const validationData: Step5Validation = {
        campaignName: campaignName.trim(),
        leadsPerDay: numberOfLeads,
        mailboxes: selectedMailboxes.map(m => m.id)
      }

      const validationErrors = validateStep5(validationData)
      setErrors(validationErrors)
      setShowErrors(true)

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
    console.log('previousMailboxes in step 5', previousMailboxes)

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
              Give your campaign a name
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
          <div>
            <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} sx={{ mt: 3, mb: 5 }}>
              Finally, select the mailbox{'(s)'} you want to use for this campaign
            </Typography>
          </div>
          <div>
            {window.location.pathname.includes('/edit/') && previousMailboxes.length > 0 && (
              <>
                <Box sx={{ p: 2, mb: 2, bgcolor: theme.palette.grey[200] }}>
                  <Typography fontSize={18} color='primary.black' sx={{ mb: 2, fontWeight: '500' }}>
                    Previously selected email(s):
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    {fetchedMailboxes
                      .filter(mailbox => previousMailboxes.some(prev => prev.mailboxId === mailbox.id))
                      .map(mailbox => (
                        <Typography key={mailbox.id} fontSize={16} color='primary.black'>
                          - {mailbox.email}
                        </Typography>
                      ))}
                  </Box>
                </Box>
              </>
            )}
          </div>
          <MailboxProvider>
            <MailboxDataGrid
              view='compact'
              selectedMailboxes={selectedMailboxes}
              setSelectedMailboxes={setSelectedMailboxes}
              initialSelectedMailboxes={previousMailboxes}
            />
          </MailboxProvider>

          <div>
            <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} sx={{ mt: 5, mb: 3 }}>
              Select LinkedIn accounts for this campaign
            </Typography>
          </div>

          <LinkedInAccountSelector
            selectedAccounts={selectedLinkedInAccounts}
            onSelectionChange={setSelectedLinkedInAccounts}
          />
        </Box>
      </motion.div>
    )
  }
)

Step5.displayName = 'Step5'
export default Step5
