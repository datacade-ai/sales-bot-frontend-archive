import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  List,
  ListItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  Tooltip,
  Badge,
  Chip,
  FormControl,
  Autocomplete,
  TextField,
  Button
} from '@mui/material'

import options from 'REDACTED.json'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { useTheme } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add'
import { allCountries } from 'src/utils/countries'
import { useOcean } from 'src/context/OceanCamp/OceanContext'

function PeopleFilter() {
  const { campaignMall, setCampaignMall, setAddedPeople, clearAllFilters, setClearAllFilters } = useOcean()
  const [seniority, setSeniority] = useState<string[]>(campaignMall.peopleFilters.seniorities || []) // Add this state
  const [department, setDepartment] = useState<string[]>(campaignMall.peopleFilters.departments || []) // Add this state
  const [jobTitle, setJobTitle] = useState<string[]>(campaignMall.peopleFilters.jobTitles || [])
  const [keywords, setkeywords] = useState<string[]>(campaignMall.peopleFilters.keywords || [])
  const [excludeJobTitle, setExcludeJobTitle] = useState<string[]>(campaignMall.peopleFilters.excludeJobTitles || [])
  const [newJobTitle, setNewJobTitle] = useState('')
  const [newExcludeJobTitle, setNewExcludeJobTitle] = useState('')
  const [newKeywords, setNewKeywords] = useState('')
  const [peopleCountries, setPeopleCountries] = useState<string[]>(campaignMall.peopleFilters.countries || [])
  const [expanded, setExpanded] = useState<string | false>(false)

  useEffect(() => {
    if (clearAllFilters) {
      setSeniority([])
      setDepartment([])
      setJobTitle([])
      setkeywords([])
      setExcludeJobTitle([])
      setPeopleCountries([])
      setClearAllFilters(false)
    }
  }, [clearAllFilters])

  const checkPeopleData = () => {
    if (
      seniority.length > 0 ||
      jobTitle.length > 0 ||
      excludeJobTitle.length > 0 ||
      department.length > 0 ||
      peopleCountries.length > 0 ||
      keywords.length > 0
    ) {
      setAddedPeople(true)
    } else {
      setAddedPeople(false)
    }
  }

  useEffect(() => {
    setCampaignMall({
      ...campaignMall,
      peopleFilters: {
        seniorities: seniority,
        departments: department,
        jobTitles: jobTitle,
        excludeJobTitles: excludeJobTitle,
        keywords: keywords,
        countries: peopleCountries
      }
    })
    checkPeopleData()
  }, [seniority, department, jobTitle, excludeJobTitle, keywords, peopleCountries])

  const hasSeniorityData = (seniority: string[] | null) => seniority && seniority.length > 0

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false)
  }

  const hasJobTitleData = (jobTitle: string[], excludeJobTitle: string[]) =>
    jobTitle.length > 0 || excludeJobTitle.length > 0

  const handleSeniorityChange = (event: any, newValue: string[]) => {
    setSeniority(newValue)
  }

  const handleDepartmentChange = (event: any, newValue: string[]) => {
    setDepartment(newValue)
  }

  const hasDepartmentData = (department: string[]) => department && department.length > 0

  const handlePeopleCountriesChange = (event: any, newValue: string[]) => {
    setPeopleCountries(newValue)
  }

  const handleAddJobTitle = () => {
    if (newJobTitle.trim() && !jobTitle.includes(newJobTitle.trim())) {
      setJobTitle([...jobTitle, newJobTitle.trim()])
      setNewJobTitle('')
    }
  }

  const handleDeleteJobTitle = (titleToDelete: string) => {
    setJobTitle(jobTitle.filter(title => title !== titleToDelete))
  }

  const handleExcludeJobTitle = () => {
    if (newExcludeJobTitle.trim() && !excludeJobTitle.includes(newExcludeJobTitle.trim())) {
      setExcludeJobTitle([...excludeJobTitle, newExcludeJobTitle.trim()])
      setNewExcludeJobTitle('')
    }
  }

  const handleDeleteExcludeJobTitle = (titleToDelete: string) => {
    setExcludeJobTitle(excludeJobTitle.filter(title => title !== titleToDelete))
  }

  const handleKeywords = () => {
    if (newKeywords.trim() && !keywords.includes(newKeywords.trim())) {
      setkeywords([...keywords, newKeywords.trim()])
      setNewKeywords('')
    }
  }

  const handleDeleteKeywords = (titleToDelete: string) => {
    setkeywords(keywords.filter(title => title !== titleToDelete))
  }

  const hasKeywordsData = (keywords: string[]) => keywords.length > 0

  const hasPeopleCountriesData = (peopleCountries: string[]) => peopleCountries.length > 0

  const theme = useTheme()

  // useEffect(() => {
  //   const handleClearFilters = () => {
  //     setSeniority([])
  //     setDepartment([])
  //     setJobTitle([])
  //     setkeywords([])
  //     setExcludeJobTitle([])
  //     setPeopleCountries([])

  //     // Automatically trigger handleApply to update the results
  //     // handleApply()
  //     alert('all filters cleared')
  //   }

  //   window.addEventListener('clearFilters', handleClearFilters)
  //   return () => {
  //     window.removeEventListener('clearFilters', handleClearFilters)
  //   }
  // }, []) // Empty dependency array since we're just setting up the listener

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ width: '100%', zIndex: 500 }}
    >
      <List
        sx={{
          height: 'fit-content',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
          overflow: 'visible',
          boxShadow: '0px 0px 8px -1px rgba(50, 71, 92, 0.42)'
        }}
      >
        <div style={{ width: '95%' }}>
          <Accordion
            expanded={expanded === 'seniority'}
            onChange={handleAccordionChange('seniority')}
            sx={{ bgcolor: 'primary.white' }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                '& .MuiAccordionSummary-content': {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1
                }
              }}
            >
              <Typography sx={{ display: 'flex', alignItems: 'top', gap: 1 }}>
                <span>
                  <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                    <g fill='none' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth={2}>
                      <path d='M18 7v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7l6-4z'></path>
                      <path d='m10 13l2-1l2 1m-4 4l2-1l2 1m-4-8l2-1l2 1'></path>
                    </g>
                  </svg>
                </span>
                Seniority
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Badge
                  sx={{
                    '& .MuiBadge-badge': {
                      right: -3,
                      top: 0
                    },
                    ml: 5
                  }}
                  badgeContent={
                    hasSeniorityData(seniority) ? (
                      <FiberManualRecordIcon
                        sx={{
                          color: theme.palette.success.main,
                          fontSize: '14px'
                        }}
                      />
                    ) : null
                  }
                />

                <Tooltip title='Filter leads by their seniority level' placement='right'>
                  <InfoOutlinedIcon
                    sx={{
                      fontSize: '1.2rem',
                      color: 'text.secondary',
                      ml: 'auto',
                      mr: 1
                    }}
                  />
                </Tooltip>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <ListItem>
                <FormControl fullWidth>
                  <Autocomplete
                    multiple
                    options={options.seniorities}
                    value={seniority}
                    onChange={handleSeniorityChange}
                    renderTags={(value: string[], getTagProps) =>
                      value.length <= 3 ? (
                        // If 3 or fewer items, show all
                        value.map((option: string, index: number) => {
                          const { key, ...tagProps } = getTagProps({ index })
                          return (
                            <Chip
                              key={key}
                              {...tagProps}
                              variant='outlined'
                              label={option}
                              sx={{
                                border: `1px solid ${theme.palette.primary.main}`,
                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main
                                }
                              }}
                            />
                          )
                        })
                      ) : (
                        // If more than 3 items, show first 3 plus count
                        <>
                          {value.slice(0, 3).map((option: string, index: number) => {
                            const { key, ...tagProps } = getTagProps({ index })
                            return (
                              <Chip
                                key={key}
                                {...tagProps}
                                variant='outlined'
                                label={option}
                                sx={{
                                  border: `1px solid ${theme.palette.primary.main}`,
                                  color: theme.palette.primary.main,
                                  '& .MuiChip-deleteIcon': {
                                    color: theme.palette.primary.main
                                  }
                                }}
                              />
                            )
                          })}
                          <Chip
                            label={`+${value.length - 3}`}
                            variant='outlined'
                            sx={{
                              border: `1px solid ${theme.palette.primary.main}`,
                              color: theme.palette.primary.main
                            }}
                          />
                        </>
                      )
                    }
                    renderInput={params => <TextField {...params} placeholder='Select seniority levels' />}
                    componentsProps={{
                      popper: {
                        sx: {
                          '& .MuiAutocomplete-listbox': {
                            '&::-webkit-scrollbar': {
                              width: '8px'
                            },
                            '&::-webkit-scrollbar-thumb': {
                              backgroundColor: theme.palette.primary.main,
                              borderRadius: '4px'
                            },
                            '&::-webkit-scrollbar-thumb:hover': {
                              backgroundColor: theme.palette.primary.dark
                            }
                          },
                          '& .MuiPaper-root': {
                            backgroundColor: theme.palette.primary.white,
                            color: theme.palette.primary.main,
                            border: `1px solid ${theme.palette.primary.main}`,
                            '& .MuiAutocomplete-option': {
                              '&:hover, &.Mui-focused': {
                                backgroundColor: theme.palette.primary.main,
                                color: theme.palette.primary.white
                              }
                            }
                          }
                        }
                      }
                    }}
                  />
                </FormControl>
              </ListItem>
            </AccordionDetails>
          </Accordion>
          <Accordion
            expanded={expanded === 'jobTitle'}
            onChange={handleAccordionChange('jobTitle')}
            sx={{ bgcolor: 'primary.white' }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                '& .MuiAccordionSummary-content': {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1
                }
              }}
            >
              <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                <span>
                  <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                    <g
                      fill='none'
                      stroke='currentColor'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={1.5}
                      color='currentColor'
                    >
                      <path d='M11.007 21H9.605c-3.585 0-5.377 0-6.491-1.135S2 16.903 2 13.25s0-5.48 1.114-6.615S6.02 5.5 9.605 5.5h3.803c3.585 0 5.378 0 6.492 1.135c.857.873 1.054 2.156 1.1 4.365'></path>
                      <path d='M20.017 20.023L22 22m-.947-4.474a3.527 3.527 0 1 0-7.053 0a3.527 3.527 0 0 0 7.053 0M16 5.5l-.1-.31c-.495-1.54-.742-2.31-1.331-2.75C13.979 2 13.197 2 11.63 2h-.263c-1.565 0-2.348 0-2.937.44c-.59.44-.837 1.21-1.332 2.75L7 5.5'></path>
                    </g>
                  </svg>
                </span>
                Job Title
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Badge
                  badgeContent={
                    hasJobTitleData(jobTitle, excludeJobTitle) ? (
                      <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                    ) : null
                  }
                />

                <Tooltip title='Include/Exclude custom job titles' placement='right'>
                  <InfoOutlinedIcon
                    sx={{
                      fontSize: '1.2rem',
                      color: 'text.secondary',
                      ml: 'auto',
                      mr: 1
                    }}
                  />
                </Tooltip>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Include Job Titles Section */}
                <Box sx={{ p: 2, bgcolor: 'primary.white', borderRadius: 1 }}>
                  <FormControl fullWidth>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                      <TextField
                        fullWidth
                        label='Job Title'
                        value={newJobTitle}
                        onChange={e => setNewJobTitle(e.target.value)}
                        onKeyPress={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleAddJobTitle()
                          }
                        }}
                      />
                      <Button
                        variant='contained'
                        onClick={handleAddJobTitle}
                        sx={{
                          backgroundImage: 'none',
                          minWidth: '40px',
                          height: '56px',
                          backgroundColor: 'white !important',
                          '&:hover': {
                            backgroundImage: 'none !important',
                            backgroundColor: 'white !important'
                          }
                        }}
                      >
                        <AddIcon style={{ color: theme.palette.primary.main }} />
                      </Button>
                    </Box>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                      {jobTitle.length <= 4 ? (
                        // If 4 or fewer items, show all
                        jobTitle.map(title => (
                          <Chip
                            key={title}
                            label={title}
                            onDelete={() => handleDeleteJobTitle(title)}
                            variant='outlined'
                            sx={{
                              '&.MuiChip-root': {
                                bgcolor: 'white !important',

                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main,
                                  '&:hover': {
                                    color: theme.palette.grey[500]
                                  }
                                }
                              }
                            }}
                          />
                        ))
                      ) : (
                        // If more than 4 items, show first 4 plus count
                        <>
                          {jobTitle.slice(0, 4).map(title => (
                            <Chip
                              key={title}
                              label={title}
                              onDelete={() => handleDeleteJobTitle(title)}
                              variant='outlined'
                              sx={{
                                '&.MuiChip-root': {
                                  bgcolor: 'white !important',

                                  color: theme.palette.primary.main,
                                  '& .MuiChip-deleteIcon': {
                                    color: theme.palette.primary.main,
                                    '&:hover': {
                                      color: theme.palette.grey[500]
                                    }
                                  }
                                }
                              }}
                            />
                          ))}
                          <Chip
                            label={`+${jobTitle.length - 4}`}
                            variant='outlined'
                            sx={{
                              '&.MuiChip-root': {
                                bgcolor: 'white !important',

                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main,
                                  '&:hover': {
                                    color: theme.palette.grey[500]
                                  }
                                }
                              }
                            }}
                          />
                        </>
                      )}
                    </Box>
                  </FormControl>
                </Box>

                {/* Exclude Job Titles Section */}
                <Box sx={{ p: 2, bgcolor: 'primary.white', borderRadius: 1 }}>
                  <Typography
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      mb: 2,
                      fontWeight: 'medium'
                    }}
                  >
                    <span>
                      <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                        <path
                          fill='currentColor'
                          d='M2 5.25A3.25 3.25 0 0 1 5.25 2h8q.15 0 .297.013a3.2 3.2 0 0 1 1.52.542a3.24 3.24 0 0 1 1.42 2.398v.006a3 3 0 0 1 .013.291V7.5h2.25a3.24 3.24 0 0 1 3.085 2.226c.107.322.165.666.165 1.024v8A3.25 3.25 0 0 1 18.75 22h-8a3.246 3.246 0 0 1-3.25-3.25V16.5H5.25q-.15 0-.297-.013a3.2 3.2 0 0 1-1.409-.47l-.01-.006a3.3 3.3 0 0 1-1.05-1.055a3.2 3.2 0 0 1-.47-1.409l-.001-.006A3 3 0 0 1 2 13.25zm1.5 2.81v1.88L9.94 3.5H8.06zM5.94 3.5h-.69A1.75 1.75 0 0 0 3.5 5.25v.69zm6.12 0L3.5 12.06v1.19q.002.31.101.588l4.04-4.04a3.26 3.26 0 0 1 2.157-2.156l4.04-4.04a1.8 1.8 0 0 0-.588-.102zm2.84 1.162L12.06 7.5h1.879L15 6.44V5.25q-.002-.31-.101-.588M7.5 12.061l-2.838 2.838q.277.1.588.101h1.19l1.06-1.06zm1.5 6.5v.189c0 .468.184.893.483 1.207L12.94 16.5h-1.88zm7.5-5.621l3.457-3.457A1.74 1.74 0 0 0 18.75 9h-.19l-2.06 2.06zm4-1.88l-9.44 9.44h1.88l7.56-7.56zm0 4l-5.44 5.44h1.88l3.56-3.56zm-.034 4.035a1.75 1.75 0 0 1-1.371 1.371zM9 10.75V15h4.25A1.75 1.75 0 0 0 15 13.25V9h-4.25A1.75 1.75 0 0 0 9 10.75'
                        ></path>
                      </svg>
                    </span>
                    Exclude Job Title
                  </Typography>
                  <FormControl fullWidth>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                      <TextField
                        fullWidth
                        label='Exclude Job Title'
                        value={newExcludeJobTitle}
                        onChange={e => setNewExcludeJobTitle(e.target.value)}
                        onKeyPress={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleExcludeJobTitle()
                          }
                        }}
                      />
                      <Button
                        variant='contained'
                        onClick={handleExcludeJobTitle}
                        sx={{
                          backgroundImage: 'none !important',
                          backgroundColor: 'white !important',
                          minWidth: '40px',
                          height: '56px',
                          '&:hover': {
                            backgroundImage: 'none !important',
                            backgroundColor: 'white !important'
                          }
                        }}
                      >
                        <AddIcon style={{ color: theme.palette.primary.main }} />
                      </Button>
                    </Box>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                      {excludeJobTitle.length <= 4 ? (
                        // If 4 or fewer items, show all
                        excludeJobTitle.map(title => (
                          <Chip
                            key={title}
                            label={title}
                            onDelete={() => handleDeleteExcludeJobTitle(title)}
                            variant='outlined'
                            sx={{
                              '&.MuiChip-root': {
                                bgcolor: 'white !important',

                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main,
                                  '&:hover': {
                                    color: theme.palette.grey[500]
                                  }
                                }
                              }
                            }}
                          />
                        ))
                      ) : (
                        // If more than 4 items, show first 4 plus count
                        <>
                          {excludeJobTitle.slice(0, 4).map(title => (
                            <Chip
                              key={title}
                              label={title}
                              onDelete={() => handleDeleteExcludeJobTitle(title)}
                              variant='outlined'
                              sx={{
                                '&.MuiChip-root': {
                                  bgcolor: 'white !important',

                                  color: theme.palette.primary.main,
                                  '& .MuiChip-deleteIcon': {
                                    color: theme.palette.primary.main,
                                    '&:hover': {
                                      color: theme.palette.grey[500]
                                    }
                                  }
                                }
                              }}
                            />
                          ))}
                          <Chip
                            label={`+${excludeJobTitle.length - 4}`}
                            variant='outlined'
                            sx={{
                              '&.MuiChip-root': {
                                bgcolor: 'white !important',

                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main,
                                  '&:hover': {
                                    color: theme.palette.grey[500]
                                  }
                                }
                              }
                            }}
                          />
                        </>
                      )}
                    </Box>
                  </FormControl>
                </Box>
              </Box>
            </AccordionDetails>
          </Accordion>

          <Accordion
            expanded={expanded === 'department'}
            onChange={handleAccordionChange('department')}
            sx={{ bgcolor: 'primary.white' }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                '& .MuiAccordionSummary-content': {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1
                }
              }}
            >
              <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                <span>
                  <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                    <path
                      fill='none'
                      stroke='currentColor'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={1.5}
                      d='M6.111 13.255c.185-.17.277-.255.389-.255s.204.085.389.255l.713.657c.086.079.129.119.182.138c.054.02.112.018.23.013l.962-.038c.248-.01.372-.014.457.057s.102.194.135.44l.132.986c.016.114.023.17.051.22c.028.048.073.083.163.154l.776.61c.192.152.288.227.307.335s-.046.212-.175.42l-.525.847c-.06.097-.09.146-.1.2s.002.111.026.223l.208.978c.052.24.077.36.022.456s-.172.134-.405.21l-.926.301c-.11.036-.165.054-.209.09c-.043.037-.07.089-.123.192l-.452.871c-.115.223-.173.334-.278.372s-.22-.01-.452-.106l-.888-.368c-.109-.045-.163-.068-.22-.068s-.111.023-.22.068l-.888.368c-.232.096-.347.144-.452.106s-.163-.15-.278-.372l-.452-.871c-.054-.103-.08-.155-.123-.191s-.099-.055-.209-.09l-.926-.302c-.233-.076-.35-.114-.405-.21s-.03-.215.022-.456l.208-.978c.024-.112.036-.168.026-.222a.6.6 0 0 0-.1-.2l-.526-.848c-.128-.208-.193-.312-.174-.42s.115-.183.307-.334l.776-.61c.09-.072.135-.107.163-.156s.035-.105.05-.22l.133-.985c.033-.245.05-.369.135-.44s.209-.067.457-.057l.963.038c.117.005.175.007.229-.013c.053-.02.096-.059.182-.138zM6.5 9h-1m5 0h-1m-3-3h-1m5 0h-1m9 9h-1m1-4h-1M14 8v14h4c1.886 0 2.828 0 3.414-.586S22 19.886 22 18v-6c0-1.886 0-2.828-.586-3.414S19.886 8 18 8zm0 0c0-2.828 0-4.243-.879-5.121C12.243 2 10.828 2 8 2s-4.243 0-5.121.879C2 3.757 2 5.172 2 8v3'
                      color='currentColor'
                    ></path>
                  </svg>
                </span>
                Department
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Badge
                  badgeContent={
                    hasDepartmentData(department) ? (
                      <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                    ) : null
                  }
                />
                <Tooltip title='Filter people by their department' placement='right'>
                  <InfoOutlinedIcon
                    sx={{
                      fontSize: '1.2rem',
                      color: 'text.secondary',
                      ml: 'auto',
                      mr: 1
                    }}
                  />
                </Tooltip>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <ListItem>
                <FormControl fullWidth>
                  <Autocomplete
                    multiple
                    options={options.departments}
                    value={department}
                    onChange={handleDepartmentChange}
                    renderTags={(value: string[], getTagProps) =>
                      value.length <= 3 ? (
                        // If 3 or fewer items, show all
                        value.map((option: string, index: number) => {
                          const { key, ...tagProps } = getTagProps({ index })
                          return (
                            <Chip
                              key={key}
                              {...tagProps}
                              variant='outlined'
                              label={option}
                              sx={{
                                border: `1px solid ${theme.palette.primary.main}`,
                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main
                                }
                              }}
                            />
                          )
                        })
                      ) : (
                        // If more than 3 items, show first 3 plus count
                        <>
                          {value.slice(0, 3).map((option: string, index: number) => {
                            const { key, ...tagProps } = getTagProps({ index })
                            return (
                              <Chip
                                key={key}
                                {...tagProps}
                                variant='outlined'
                                label={option}
                                sx={{
                                  border: `1px solid ${theme.palette.primary.main}`,
                                  color: theme.palette.primary.main,
                                  '& .MuiChip-deleteIcon': {
                                    color: theme.palette.primary.main
                                  }
                                }}
                              />
                            )
                          })}
                          <Chip
                            label={`+${value.length - 3}`}
                            variant='outlined'
                            sx={{
                              border: `1px solid ${theme.palette.primary.main}`,
                              color: theme.palette.primary.main
                            }}
                          />
                        </>
                      )
                    }
                    renderInput={params => <TextField {...params} placeholder='Select departments' />}
                    componentsProps={{
                      popper: {
                        sx: {
                          '& .MuiAutocomplete-listbox': {
                            '&::-webkit-scrollbar': {
                              width: '8px'
                            },
                            '&::-webkit-scrollbar-thumb': {
                              backgroundColor: theme.palette.primary.main,
                              borderRadius: '4px'
                            },
                            '&::-webkit-scrollbar-thumb:hover': {
                              backgroundColor: theme.palette.primary.dark
                            }
                          },
                          '& .MuiPaper-root': {
                            backgroundColor: theme.palette.primary.white,
                            color: theme.palette.primary.main,
                            border: `1px solid ${theme.palette.primary.main}`,
                            '& .MuiAutocomplete-option': {
                              '&:hover, &.Mui-focused': {
                                backgroundColor: theme.palette.primary.main,
                                color: theme.palette.primary.white
                              }
                            }
                          }
                        }
                      }
                    }}
                  />
                </FormControl>
              </ListItem>
            </AccordionDetails>
          </Accordion>
          <Accordion
            expanded={expanded === 'keywords'}
            onChange={handleAccordionChange('keywords')}
            sx={{ bgcolor: 'primary.white' }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                '& .MuiAccordionSummary-content': {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1
                }
              }}
            >
              <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                <span>
                  <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                    <path
                      fill='none'
                      stroke='currentColor'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M21 15V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10m6-6v.172a2 2 0 0 1-.586 1.414l-3.828 3.828a2 2 0 0 1-1.414.586H15m6-6h-4a2 2 0 0 0-2 2v4M7 7h10M7 11h10M7 15h4'
                    ></path>
                  </svg>
                </span>
                Keywords
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Badge
                  badgeContent={
                    hasKeywordsData(keywords) ? (
                      <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                    ) : null
                  }
                />
                <Tooltip title='Filter people by their keywords' placement='right'>
                  <InfoOutlinedIcon
                    sx={{
                      fontSize: '1.2rem',
                      color: 'text.secondary',
                      ml: 'auto',
                      mr: 1
                    }}
                  />
                </Tooltip>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <ListItem>
                <FormControl fullWidth>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                    <TextField
                      fullWidth
                      label='Keywords'
                      value={newKeywords}
                      onChange={e => setNewKeywords(e.target.value)}
                      onKeyPress={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleKeywords()
                        }
                      }}
                    />
                    <Button
                      variant='contained'
                      onClick={handleKeywords}
                      sx={{
                        backgroundImage: 'none',
                        minWidth: '40px',
                        height: '56px',
                        backgroundColor: 'white !important',
                        '&:hover': {
                          backgroundImage: 'none !important',
                          backgroundColor: 'white !important'
                        }
                      }}
                    >
                      <AddIcon style={{ color: theme.palette.primary.main }} />
                    </Button>
                  </Box>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                    {keywords.length <= 4 ? (
                      // If 4 or fewer items, show all
                      keywords.map(title => (
                        <Chip
                          key={title}
                          label={title}
                          onDelete={() => handleDeleteKeywords(title)}
                          variant='outlined'
                          sx={{
                            '&.MuiChip-root': {
                              bgcolor: 'white !important',

                              color: theme.palette.primary.main,
                              '& .MuiChip-deleteIcon': {
                                color: theme.palette.primary.main,
                                '&:hover': {
                                  color: theme.palette.grey[500]
                                }
                              }
                            }
                          }}
                        />
                      ))
                    ) : (
                      // If more than 4 items, show first 4 plus count
                      <>
                        {keywords.slice(0, 4).map(title => (
                          <Chip
                            key={title}
                            label={title}
                            onDelete={() => handleDeleteKeywords(title)}
                            variant='outlined'
                            sx={{
                              '&.MuiChip-root': {
                                bgcolor: 'white !important',

                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main,
                                  '&:hover': {
                                    color: theme.palette.grey[500]
                                  }
                                }
                              }
                            }}
                          />
                        ))}
                        <Chip
                          label={`+${keywords.length - 4}`}
                          variant='outlined'
                          sx={{
                            '&.MuiChip-root': {
                              bgcolor: 'white !important',

                              color: theme.palette.primary.main,
                              '& .MuiChip-deleteIcon': {
                                color: theme.palette.primary.main,
                                '&:hover': {
                                  color: theme.palette.grey[500]
                                }
                              }
                            }
                          }}
                        />
                      </>
                    )}
                  </Box>
                </FormControl>
              </ListItem>
            </AccordionDetails>
          </Accordion>
          <Accordion
            expanded={expanded === 'peopleCountries'}
            onChange={handleAccordionChange('peopleCountries')}
            sx={{ bgcolor: 'primary.white' }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                '& .MuiAccordionSummary-content': {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1
                }
              }}
            >
              <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                <span>
                  <svg xmlns='https://example.invalid' width='1.4em' height='1.4em' viewBox='0 0 2048 2048'>
                    <path
                      fill='currentColor'
                      d='M496 883q13 0 29 4t32 11t32 13t29 12l-16 2q-8 1-17 1q-17 REDACTED 0-18 4t-16 9q0-4-7-4q7-7 26-11t29-5m135 45q41 0 75 14q-14 5-28 8t-29 4q-20 0-36-4q5-8 10-10t8-12M1024 0q141 0 271 37t244 103t208 161t160 207t104 244t37 272q0 141-37 271t-103 244t-161 208t-207 160t-244 104t-272 37q-141 REDACTED REDACTED 37t272-37m762 555q-14-22-28-42t-29-41q-2 9-5 13t-4 18q0 9 7 17t18 16t22 12t19 7m-69-98q0 8-3 11h6q4 0 6 1zm-693 1463q114 0 REDACTED REDACTED REDACTED 3-26 8t-25 11t-26 8t-27 4l-16-2l3-7q-14 4-30 10t-31 6q-10 REDACTED 5 9 REDACTED 0 REDACTED 4-27 11t-32 18t-25 24t-11 27l6 19q-18 29-40 36t-45 8t-48 0t-48 REDACTED 0-172 17t-164 49t-153 80t-135 108q26 0 40 13t26 29t25 29t35 REDACTED 15-10t17-7q30 0 46 3t28 11t21 23t28 38l36-28q10 4 32 13t45 22t39 27t17 26q0 15-11 24t-29 15t-37 9t-38 8t-29 10t-12 17l58 19q-20 17-43 31t-48 26l4 17l-92 36v28l-7 3l5-35l-4-1q-7 0-8 3t-1 7t2 8t1 6l-13-7l2 4q0 3 3 9t8 11t8 10t4 5q0 3-4 6t-10 4t-8 3t0 1q14 0 6 2t-25 10t-31 23t-16 44q0 17 1 33t-1 REDACTED 4l21 14q-17-2-35-4t-37-1t-34 8t-30 21l-6 45q0 32 14 52t49 21q30 0 59-9t57-21q-9 22-20 42t-16 44l13 6q24-16 44-5t39 32t39 43t43 32l-34 18l-80-45q1 2 2 9t-1 REDACTED 107q0 122 33 238t93 218t147 186t193 REDACTED REDACTED 5q17-39 46-53t73-15q5 0 21 4t34 11t34 11t24 8q0 7 8 9t9 7l-2 8q3 1 14 7t24 15t23 16t14 11q18 0 49 12t68 30t73 43t68 50t49 50t20 44l-34 36q4 51-7 78t-34 45t-53 30t-65 34q0 20-10 43t-25 44t-36 35t-42 14l-42-32q2 2 0 7t-5 2q10 19 5 44t-17 51t-27 49t-27 39q54 14 108 21t109 7'
                    ></path>
                  </svg>
                </span>
                Target Countries
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Badge
                  badgeContent={
                    hasPeopleCountriesData(peopleCountries) ? (
                      <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                    ) : null
                  }
                />
                <Tooltip title='Filter people by their countries' placement='right'>
                  <InfoOutlinedIcon
                    sx={{
                      fontSize: '1.2rem',
                      color: 'text.secondary',
                      ml: 'auto',
                      mr: 1
                    }}
                  />
                </Tooltip>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <ListItem>
                <FormControl fullWidth>
                  <Autocomplete
                    multiple
                    options={allCountries}
                    value={peopleCountries}
                    onChange={handlePeopleCountriesChange}
                    renderOption={(props, option) => (
                      <li {...props}>
                        <img
                          src={`/assets/flagsRectangle/${option.toLowerCase()}.svg`}
                          alt={`${option.toLowerCase()} flag`}
                          style={{ width: '32px', height: '32px', marginRight: '8px' }}
                        />
                        {option}
                      </li>
                    )}
                    renderTags={(value: string[], getTagProps) =>
                      value.length <= 3 ? (
                        // If 3 or fewer items, show all
                        value.map((option: string, index: number) => {
                          const { key, ...tagProps } = getTagProps({ index })
                          return (
                            <Chip
                              key={key}
                              {...tagProps}
                              variant='outlined'
                              label={option}
                              sx={{
                                border: `1px solid ${theme.palette.primary.main}`,
                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main
                                }
                              }}
                            />
                          )
                        })
                      ) : (
                        // If more than 3 items, show first 3 plus count
                        <>
                          {value.slice(0, 3).map((option: string, index: number) => {
                            const { key, ...tagProps } = getTagProps({ index })
                            return (
                              <Chip
                                key={key}
                                {...tagProps}
                                variant='outlined'
                                label={option}
                                sx={{
                                  border: `1px solid ${theme.palette.primary.main}`,
                                  color: theme.palette.primary.main,
                                  '& .MuiChip-deleteIcon': {
                                    color: theme.palette.primary.main
                                  }
                                }}
                              />
                            )
                          })}
                          <Chip
                            label={`+${value.length - 3}`}
                            variant='outlined'
                            sx={{
                              border: `1px solid ${theme.palette.primary.main}`,
                              color: theme.palette.primary.main
                            }}
                          />
                        </>
                      )
                    }
                    renderInput={params => <TextField {...params} placeholder='Select target countries' />}
                    componentsProps={{
                      popper: {
                        sx: {
                          '& .MuiAutocomplete-listbox': {
                            '&::-webkit-scrollbar': {
                              mt: 10,
                              width: '8px'
                            },
                            '&::-webkit-scrollbar-thumb': {
                              backgroundColor: theme.palette.primary.main,
                              borderRadius: '4px'
                            },
                            '&::-webkit-scrollbar-thumb:hover': {
                              backgroundColor: theme.palette.primary.dark
                            }
                          },
                          '& .MuiPaper-root': {
                            backgroundColor: theme.palette.primary.white,
                            color: theme.palette.primary.main,
                            border: `1px solid ${theme.palette.primary.main}`,
                            '& .MuiAutocomplete-option': {
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              '&:hover, &.Mui-focused': {
                                backgroundColor: theme.palette.primary.main,
                                color: theme.palette.primary.white
                              }
                            }
                          }
                        }
                      }
                    }}
                  />
                </FormControl>
              </ListItem>
            </AccordionDetails>
          </Accordion>
        </div>
      </List>
    </motion.div>
  )
}

export default PeopleFilter
