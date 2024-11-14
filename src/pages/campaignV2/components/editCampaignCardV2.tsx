import React, { useState } from 'react'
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
  Tooltip
} from '@mui/material'
import { SlOptionsVertical } from 'react-icons/sl'

import { CampaignV2 } from 'src/services/campaignV2/campaignV2.service'
import { format } from 'date-fns'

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

const ExistingCampaignCard: React.FC<ExistingCampaignCardProps> = ({ campaign }) => {
  const router = useRouter()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [isActive, setIsActive] = useState(campaign.isActive)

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

  const handleToggleActive = () => {
    setIsActive(!isActive)
    // Here you would typically call an API to update the campaign status
    handleMenuClose()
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

  return (
    <Card
      onClick={handleCardClick}
      sx={{
        width: '100%',
        height: '180px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px',
        boxSizing: 'border-box',
        cursor: 'pointer',
        border: '1px solid #E0E0E0',
        transition: 'transform 0.3s ease-in-out',

        '&:hover': {
          transform: 'scale(1.02)'
        },
        backgroundColor: 'primary.white'
      }}
    >
      <CardContent
        style={{
          padding: '0px',
          height: '100%'
          // position: 'absolute',
          // top: '-20px',
          // // backgroundColor: 'red',
          // display: 'flex',
          // flexDirection: 'column',
          // alignItems: 'flex-start',
          // gap: '70px'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant='h6' color='primary.black' fontWeight='600' fontSize='22px'>
              {campaign.name || 'Unnamed Campaign'}
            </Typography>
            <div>
              <Chip
                label={isActive ? 'Active' : 'Inactive'}
                size='small'
                sx={{
                  py: 3,
                  borderRadius: 50,
                  backgroundColor: 'primary.white',
                  border: '2px solid',
                  borderColor: isActive ? 'success.main' : 'error.main',
                  fontWeight: 600,
                  mr: 1,
                  '& .MuiChip-label': {
                    '&::before': {
                      content: isActive ? '""' : '""',
                      display: 'inline-block',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: isActive ? 'success.main' : 'error.main',
                      marginRight: '5px'
                    }
                  },
                  color: isActive ? 'success.main' : 'error.main'
                }}
              />
              <IconButton onClick={handleMenuOpen}>
                <SlOptionsVertical fontSize='16px' />
              </IconButton>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
              <div>{renderCountryChips()}</div>
              <div>{renderKeywordChips()}</div>
            </div>
            <Typography variant='body2' color='primary.black' fontWeight='400' fontSize='18px'>
              Started on: {format(new Date(campaign.createdAt), 'MMM d, yyyy')}
            </Typography>
          </div>
        </div>
      </CardContent>
      {/* <div style={{ position: 'absolute', bottom: '10%', right: '60%', textAlign: 'center', zIndex: 1000 }}>
        {renderKeywordChips()}
      </div>
      <Box style={{ position: 'absolute', bottom: '30px', right: '50px', textAlign: 'center' }}></Box>
      <Box
        sx={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'primary.white'
        }}
      >
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose} onClick={e => e.stopPropagation()}>
          <MenuItem onClick={handleToggleActive}>{isActive ? 'Deactivate' : 'Activate'} Campaign</MenuItem>
        </Menu>
      </Box> */}
    </Card>
  )
}

export default ExistingCampaignCard
