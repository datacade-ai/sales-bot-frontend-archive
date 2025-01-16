import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Box,
  Chip,
  Menu,
  MenuItem,
  Avatar,
  AvatarGroup,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material'
import { SlOptionsVertical } from 'react-icons/sl'

import { CampaignV2, pausePlayCampaign } from 'src/services/campaignV2/campaignV2.service'
import { format } from 'date-fns'
import { margin } from '@mui/system'
import { useTheme } from '@mui/material/styles'

interface ExistingCampaignCardProps {
  campaign: CampaignV2
}

const COUNTRY_CODE_MAPPING: { [key: string]: string } = {
  afghanistan: 'AF',
  albania: 'AL',
  algeria: 'DZ',
  andorra: 'AD',
  angola: 'AO',
  'antigua and barbuda': 'AG',
  argentina: 'AR',
  armenia: 'AM',
  australia: 'AU',
  austria: 'AT',
  azerbaijan: 'AZ',
  bahamas: 'BS',
  bahrain: 'BH',
  bangladesh: 'BD',
  barbados: 'BB',
  belarus: 'BY',
  belgium: 'BE',
  belize: 'BZ',
  benin: 'BJ',
  bhutan: 'BT',
  bolivia: 'BO',
  'bosnia and herzegovina': 'BA',
  botswana: 'BW',
  brazil: 'BR',
  brunei: 'BN',
  bulgaria: 'BG',
  'burkina faso': 'BF',
  burundi: 'BI',
  'cabo verde': 'CV',
  cambodia: 'KH',
  cameroon: 'CM',
  canada: 'CA',
  'central african republic': 'CF',
  chad: 'TD',
  chile: 'CL',
  china: 'CN',
  colombia: 'CO',
  comoros: 'KM',
  congo: 'CG',
  'costa rica': 'CR',
  croatia: 'HR',
  cuba: 'CU',
  cyprus: 'CY',
  'czech republic': 'CZ',
  'democratic republic of the congo': 'CD',
  denmark: 'DK',
  djibouti: 'DJ',
  dominica: 'DM',
  'dominican republic': 'DO',
  ecuador: 'EC',
  egypt: 'EG',
  'el salvador': 'SV',
  'equatorial guinea': 'GQ',
  eritrea: 'ER',
  estonia: 'EE',
  eswatini: 'SZ',
  ethiopia: 'ET',
  fiji: 'FJ',
  finland: 'FI',
  france: 'FR',
  gabon: 'GA',
  gambia: 'GM',
  georgia: 'GE',
  germany: 'DE',
  ghana: 'GH',
  greece: 'GR',
  grenada: 'GD',
  guatemala: 'GT',
  guinea: 'GN',
  'guinea-bissau': 'GW',
  guyana: 'GY',
  haiti: 'HT',
  honduras: 'HN',
  hungary: 'HU',
  iceland: 'IS',
  india: 'IN',
  indonesia: 'ID',
  iran: 'IR',
  iraq: 'IQ',
  ireland: 'IE',
  israel: 'IL',
  italy: 'IT',
  jamaica: 'JM',
  japan: 'JP',
  jordan: 'JO',
  kazakhstan: 'KZ',
  kenya: 'KE',
  kiribati: 'KI',
  kuwait: 'KW',
  kyrgyzstan: 'KG',
  laos: 'LA',
  latvia: 'LV',
  lebanon: 'LB',
  lesotho: 'LS',
  liberia: 'LR',
  libya: 'LY',
  liechtenstein: 'LI',
  lithuania: 'LT',
  luxembourg: 'LU',
  madagascar: 'MG',
  malawi: 'MW',
  malaysia: 'MY',
  maldives: 'MV',
  mali: 'ML',
  malta: 'MT',
  'marshall islands': 'MH',
  mauritania: 'MR',
  mauritius: 'MU',
  mexico: 'MX',
  micronesia: 'FM',
  moldova: 'MD',
  monaco: 'MC',
  mongolia: 'MN',
  montenegro: 'ME',
  morocco: 'MA',
  mozambique: 'MZ',
  myanmar: 'MM',
  namibia: 'NA',
  nauru: 'NR',
  nepal: 'NP',
  netherlands: 'NL',
  'new zealand': 'NZ',
  nicaragua: 'NI',
  niger: 'NE',
  nigeria: 'NG',
  'north korea': 'KP',
  'north macedonia': 'MK',
  norway: 'NO',
  oman: 'OM',
  pakistan: 'PK',
  palau: 'PW',
  panama: 'PA',
  'papua new guinea': 'PG',
  paraguay: 'PY',
  peru: 'PE',
  philippines: 'PH',
  poland: 'PL',
  portugal: 'PT',
  qatar: 'QA',
  romania: 'RO',
  russia: 'RU',
  rwanda: 'RW',
  'saint kitts and nevis': 'KN',
  'saint lucia': 'LC',
  'saint vincent and the grenadines': 'VC',
  samoa: 'WS',
  'san marino': 'SM',
  'sao tome and principe': 'ST',
  'saudi arabia': 'SA',
  senegal: 'SN',
  serbia: 'RS',
  seychelles: 'SC',
  'sierra leone': 'SL',
  singapore: 'SG',
  slovakia: 'SK',
  slovenia: 'SI',
  'solomon islands': 'SB',
  somalia: 'SO',
  'south africa': 'ZA',
  'south korea': 'KR',
  'south sudan': 'SS',
  spain: 'ES',
  'sri lanka': 'LK',
  sudan: 'SD',
  suriname: 'SR',
  sweden: 'SE',
  switzerland: 'CH',
  syria: 'SY',
  taiwan: 'TW',
  tajikistan: 'TJ',
  tanzania: 'TZ',
  thailand: 'TH',
  'timor-leste': 'TL',
  togo: 'TG',
  tonga: 'TO',
  'trinidad and tobago': 'TT',
  tunisia: 'TN',
  turkey: 'TR',
  turkmenistan: 'TM',
  tuvalu: 'TV',
  uganda: 'UG',
  ukraine: 'UA',
  uae: 'AE',
  uk: 'GB',
  usa: 'US',
  'united states of america': 'US',
  uruguay: 'UY',
  uzbekistan: 'UZ',
  vanuatu: 'VU',
  'vatican city': 'VA',
  venezuela: 'VE',
  vietnam: 'VN',
  yemen: 'YE',
  zambia: 'ZM',
  zimbabwe: 'ZW'
}

const convertTo12Hour = (time24: string | undefined) => {
  if (!time24) return ''
  const [hours, minutes] = time24.split(':')
  const hour = parseInt(hours)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  return `${hour12}:${minutes} ${ampm}`
}

const ExistingCampaignCard: React.FC<ExistingCampaignCardProps> = ({ campaign }) => {
  const theme = useTheme()
  const router = useRouter()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [isActive, setIsActive] = useState(campaign.isActive)
  const [isLoading, setIsLoading] = useState(false)
  const [openConfirmModal, setOpenConfirmModal] = useState(false)

  const switchStyles = `
    .checkbox-apple {
      position: relative;
      width: 50px;
      height: 25px;
      margin: 20px;
      -webkit-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
      user-select: none;
    }

    .checkbox-apple label {
      position: absolute;
      top: 0;
      left: 0;
      width: 50px;
      height: 25px;
      border-radius: 50px;
      background: linear-gradient(to bottom, #b3b3b3, #e6e6e6);
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .checkbox-apple label:after {
      content: '';
      position: absolute;
      top: 1px;
      left: 1px;
      width: 23px;
      height: 23px;
      border-radius: 50%;
      background-color: #fff;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      transition: all 0.3s ease;
    }

    .checkbox-apple input[type="checkbox"]:checked + label {
      background: ${theme.palette.primary.main};
    }

    .checkbox-apple input[type="checkbox"]:checked + label:after {
      transform: translateX(25px);
    }

    .checkbox-apple label:hover {
      background: linear-gradient(to bottom, #b3b3b3, #e6e6e6);
    }

    .checkbox-apple label:hover:after {
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    }

    .yep {
      position: absolute;
      top: 0;
      left: 0;
      width: 50px;
      height: 25px;
      opacity: 0;
      cursor: pointer;
    }

    @keyframes pulse {
      0% { opacity: 1; }
      50% { opacity: 0.5; }
      100% { opacity: 1; }
    }

    .checkbox-apple.loading label {
      animation: pulse 1s infinite;
      pointer-events: none;
    }

    .checkbox-apple.loading input {
      pointer-events: none;
    }
  `

  useEffect(() => {
    const styleSheet = document.createElement('style')
    styleSheet.innerText = switchStyles
    document.head.appendChild(styleSheet)

    return () => {
      document.head.removeChild(styleSheet)
    }
  }, [])

  const handleCardClick = () => {
    router.push(`campaignV2/campaignDetails/${campaign.id}?parentId=${campaign.parentId}`)
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleToggleActive = async (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()

    if (isActive) {
      setOpenConfirmModal(true)
      return
    }

    await toggleCampaignStatus()
  }

  const toggleCampaignStatus = async () => {
    setIsLoading(true)
    try {
      const response = await pausePlayCampaign(campaign.id, !campaign.isActive)
      console.log('response from toggle active', response)
      setIsActive(!isActive)
    } catch (error) {
      console.error('Error toggling campaign status:', error)
      // Optionally show an error message to the user
    } finally {
      setIsLoading(false)
      handleMenuClose()
      setOpenConfirmModal(false)
    }
  }

  const leadProgress = (15000 / 20000) * 100 // Static value for example

  const getCountryCode = (country: string): string => {
    const normalizedCountry = country.trim().toLowerCase()

    return COUNTRY_CODE_MAPPING[normalizedCountry] || 'PK' // UN as fallback for unknown countries
  }

  const renderCountryChips = () => {
    const countries = campaign.locations || []
    return (
      <Box display='flex' alignItems='center' flexWrap='wrap' gap={0.5}>
        <AvatarGroup
          max={3}
          // spacing='small'
          spacing='medium'
          sx={{
            '& .MuiAvatar-root': {
              height: '26px',
              width: '26px',
              fontSize: '14px',
              borderColor: 'white',
              marginLeft: '-8px',
              '&:first-of-type': {
                marginLeft: 0
              }
            },
            '& .MuiAvatarGroup-avatar': {
              border: '1px solid white !important'
              // backgroundColor: 'primary.main'
            }
          }}
        >
          {countries.map((country, index) => {
            const countryCode = getCountryCode(country)
            const formattedCountry = country.trim().toLowerCase().replace(/\s+/g, '')

            return (
              <Tooltip key={`${country}-${index}`} title={country}>
                <Avatar
                  alt={`${country} flag`}
                  // src={`/assets/roundedFlags/${formattedCountry}-flag-circular.svg`}
                  src={`/assets/countrySvg/${formattedCountry}.svg`}
                  // sizes='18px'
                  sx={{
                    // width: '22px',
                    // height: '22px',
                    border: '5px solid white !important',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'primary.main',
                    '& img': {
                      objectFit: 'cover !important',
                      width: '100%',
                      height: '100%'
                    }
                  }}
                  onError={e => {
                    console.error('Error loading flag:', country)
                    ;(e.target as HTMLImageElement).src = '/assets/fallback-flag.svg'
                  }}
                />
              </Tooltip>
            )
          })}
        </AvatarGroup>
      </Box>
    )
  }

  const renderKeywordChips = () => {
    const keywords = campaign.keywords || []
    const visibleKeywords = keywords.slice(0, 2)
    const remainingCount = keywords.length - 2

    return (
      <>
        <Box display='flex' alignItems='center' flexWrap='wrap' gap={0.5}>
          <Typography variant='body2' color='primary.black' fontWeight='400' fontSize='18px' mr={1}>
            Keywords:
          </Typography>
          {visibleKeywords.map((keyword, index) => (
            <Chip
              key={index}
              label={keyword}
              size='small'
              sx={{ backgroundColor: 'primary.lightPink', color: 'primary.main', fontWeight: 600 }}
            />
          ))}
          {remainingCount > 0 && <Chip label={`+${remainingCount}`} size='small' variant='outlined' />}
        </Box>
      </>
    )
  }

  // useEffect(() => {
  //   const pause = async () => {
  //     const response = await pausePlayCampaign(campaign.id)
  //     console.log('response from pause', response)
  //   }
  //   pause()
  // }, [campaign])
  return (
    <>
      <Card
        onClick={handleCardClick}
        sx={{
          width: '100%',
          height: 'auto',
          padding: '16px',
          cursor: 'pointer',
          border: '1px solid #E0E0E0',
          borderRadius: '12px',

          transition: 'transform 0.3s ease-in-out',
          boxShadow: '0px 0px 10px 0px rgba(0, 0, 0, 0.1)',
          '&:hover': {
            transform: 'scale(1.02)'
          },
          backgroundColor: 'primary.white'
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
          <Box>
            <Typography variant='h5' color='primary.black' fontWeight='700' fontSize='24px' mb={1}>
              {campaign.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant='body2' sx={{ display: 'flex', alignItems: 'center', color: 'primary.white' }}>
                <Box component='span' sx={{ mr: 1 }}>
                  📅
                </Box>
                <Typography variant='body2' color='primary.black' fontWeight='600' sx={{ fontSize: '18px', ml: 2 }}>
                  Started on:
                </Typography>
                <Typography variant='body2' color='primary.black' fontWeight='600' sx={{ fontSize: '18px', ml: 2 }}>
                  {format(new Date(campaign.createdAt), 'MMM d, yyyy')}
                </Typography>
              </Typography>
            </Box>
          </Box>

          <Tooltip
            title={isLoading ? 'Processing...' : campaign.isActive ? 'Pause campaign' : 'Resume campaign'}
            placement='left'
            followCursor={true}
          >
            <div className={`checkbox-apple ${isLoading ? 'loading' : ''}`} onClick={e => e.stopPropagation()}>
              <input
                className='yep'
                type='checkbox'
                id={`check-apple-${campaign.id}`}
                checked={isActive}
                onChange={e => handleToggleActive(e as any)}
                disabled={isLoading}
              />
              <label htmlFor={`check-apple-${campaign.id}`}></label>
            </div>
          </Tooltip>
          {/* <Chip
              label={campaign.isActive ? 'ACTIVE' : 'INACTIVE'}
              size='small'
              sx={{
                backgroundColor: campaign.isActive ? '#E8F5E9' : '#FFEBE9',
                color: campaign.isActive ? '#2E7D32' : '#F44336',
                fontWeight: 600,
                borderRadius: '16px',
                height: '24px'
              }}
            /> */}
        </Box>

        <Box sx={{ display: 'flex', gap: 4, borderBottom: '1px solid #E0E0E0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box component='span' sx={{ color: 'primary.main' }}>
              🎯
            </Box>
            <Box>
              <Typography variant='body2' color='gray.500' fontWeight='600'>
                Leads per day
              </Typography>
              <Typography variant='h6' color='primary.black' fontWeight='600'>
                {campaign.leadsPerDay}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ mt: 3 }}>
          <Typography variant='body2' color='gray.500' fontWeight='600' mb={1}>
            Active hours
          </Typography>
          <Typography variant='body1' fontWeight='500' color='primary.black'>
            {convertTo12Hour(campaign.allowSendingFrom)} - {convertTo12Hour(campaign.allowSendingTo)}
          </Typography>
        </Box>

        <Box sx={{ mt: 2 }}>
          <Typography variant='body2' color='gray.500' fontWeight='600' mb={1}>
            Active days
          </Typography>
          <Typography variant='body1' fontWeight='500' color='primary.black'>
            {campaign.dayOfWeek
              ?.map(day => {
                const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
                return days[day]
              })
              .join(', ')}
          </Typography>
        </Box>
      </Card>

      <Dialog
        open={openConfirmModal}
        onClose={() => setOpenConfirmModal(false)}
        onClick={e => e.stopPropagation()}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle sx={{ pb: 1, backgroundColor: 'primary.white', color: 'primary.black' }}>
          Confirm Campaign Deactivation
        </DialogTitle>
        <DialogContent sx={{ pb: 10, backgroundColor: 'primary.white' }}>
          Are you sure you want to deactivate{' '}
          <span style={{ color: 'primary.black !important', fontWeight: 600 }}>{campaign.name}</span>? This will pause
          all campaign activities.
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, backgroundColor: 'primary.white' }}>
          <Button
            sx={{
              backgroundImage: 'none',
              backgroundColor: 'primary.white',
              '&:hover': { backgroundColor: 'primary.white' }
            }}
            onClick={() => setOpenConfirmModal(false)}
            variant='outlined'
            color='primary'
          >
            Cancel
          </Button>
          <Button
            sx={{
              backgroundImage: 'none',
              backgroundColor: 'primary.main',
              '&:hover': { backgroundImage: 'none' }
            }}
            onClick={toggleCampaignStatus}
            variant='contained'
            color='primary'
            disabled={isLoading}
          >
            {isLoading ? 'Deactivating...' : 'Deactivate'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ExistingCampaignCard
