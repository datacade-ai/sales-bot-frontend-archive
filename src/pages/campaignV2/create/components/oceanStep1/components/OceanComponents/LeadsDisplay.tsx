import React, { useState, useEffect, useCallback } from 'react'
import { useOceanLeads } from 'src/context/oceanLeads/OceanLeadsContext'
import { OceanLead, OceanLeadsResponse } from 'src/context/oceanLeads/OceanLeadsContext'
import { DataGrid } from '@mui/x-data-grid'
import { motion } from 'framer-motion'
import { Facebook, Twitter, Email, LinkedIn, GitHub, Language } from '@mui/icons-material'
import { IconButton, Tooltip, Typography, Chip, Box, Skeleton, Button } from '@mui/material'
import Image from 'next/image'
import PeopleAltIcon from '@mui/icons-material/PeopleAlt'
import { useTheme } from '@mui/material/styles'
import router from 'next/router'
import ClearIcon from '@mui/icons-material/Clear'

// Add this new component above the LeadsDisplay component
const NameCell = React.memo(({ row }: { row: any }) => {
  const [validPhotoUrl, setValidPhotoUrl] = useState<boolean | null>(null)
  const checkImageUrl = useCallback(async (url: string): Promise<boolean> => {
    if (!url || url.includes('errors.edgesuite.net')) return false

    try {
      const response = await fetch(url, {
        method: 'GET',
        mode: 'no-cors',
        credentials: 'omit'
      })
      return response !== undefined
    } catch (error) {
      console.error('Error checking image URL:', error)
      return false
    }
  }, [])

  useEffect(() => {
    if (row.photo_url) {
      checkImageUrl(row.photo_url).then(setValidPhotoUrl)
    }
  }, [row.photo_url, checkImageUrl])

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        py: 1,
        // border: `1px solid ${theme.palette.primary.main}`,
        borderRadius: '50px'
      }}
    >
      {row.photo_url && validPhotoUrl ? (
        <Box
          component='img'
          src={row.photo_url}
          alt={`${row.first_name} ${row.last_name}`}
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50px',
            objectFit: 'cover',
            border: '2px solid #E2E8F0',
            transition: 'transform 0.2s ease',
            '&:hover': {
              transform: 'scale(1.05)'
            }
          }}
          onError={(e: any) => {
            e.currentTarget.style.display = 'none'
            setValidPhotoUrl(false)
          }}
        />
      ) : (
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50px',
            backgroundColor: '#EDF2F7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.2rem',
            fontWeight: 600,
            color: 'gray.500',
            border: '2px solid #E2E8F0'
          }}
        >
          {row.first_name?.[0]?.toUpperCase() || '?'}
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography
          sx={{
            fontWeight: 600,
            color: '#1A202C',
            fontSize: '0.95rem',
            lineHeight: 1.4
          }}
        >
          {`${row.first_name} ${row.last_name}`}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            gap: 1,
            '& .MuiIconButton-root': {
              padding: '4px',
              color: '#718096',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: '#EDF2F7',
                color: '#4318FF',
                transform: 'translateY(-1px)'
              }
            }
          }}
        >
          {row.facebook_url && (
            <Tooltip title='Facebook'>
              <IconButton size='small' href={row.facebook_url} target='_blank'>
                <Facebook fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
          {row.twitter_url && (
            <Tooltip title='Twitter'>
              <IconButton size='small' href={row.twitter_url} target='_blank'>
                <Twitter fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
          {row.email && (
            <Tooltip title='Copy Email'>
              <IconButton
                size='small'
                onClick={() => {
                  navigator.clipboard.writeText(row.email)
                  // Optional: You could add a temporary tooltip to show it was copied
                  // This would require additional state management
                }}
              >
                <Email fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
          {row.linkedin_url && (
            <Tooltip title='LinkedIn'>
              <IconButton size='small' href={row.linkedin_url} target='_blank'>
                <LinkedIn fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
          {row.github_url && (
            <Tooltip title='GitHub'>
              <IconButton size='small' href={row.github_url} target='_blank'>
                <GitHub fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>
    </Box>
  )
})

NameCell.displayName = 'NameCell'

function LeadsDisplay() {
  const theme = useTheme()
  const { leads, totalAvailable } = useOceanLeads()
  console.log('totalAvailable in leads display', totalAvailable)
  const [countryNames, setCountryNames] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  // Add this function to fetch country names
  const fetchCountryName = async (code: string) => {
    try {
      const response = await fetch(`https://example.invalid${code}`)
      const [data] = await response.json()
      return data.name.common
    } catch (error) {
      console.error(`Error fetching country name for ${code}:`, error)
      return code // Return the code if fetch fails
    }
  }

  // Add this effect to load country names
  useEffect(() => {
    const loadCountryNames = async () => {
      const leadsData = isLeadsResponse(leads) ? leads.leads : leads
      if (!Array.isArray(leadsData)) return

      const uniqueCountryCodes = [...new Set(leadsData.map(lead => lead.country))]
      const names: Record<string, string> = {}

      await Promise.all(
        uniqueCountryCodes.map(async code => {
          if (code) {
            names[code] = await fetchCountryName(code)
          }
        })
      )

      setCountryNames(names)
    }

    loadCountryNames()
  }, [leads])

  console.log('leads in leads display', leads)
  // Type guard to check if leads is the response object
  const isLeadsResponse = (leads: OceanLeadsResponse | OceanLead[]): leads is OceanLeadsResponse => {
    return !Array.isArray(leads) && 'leads' in leads
  }

  // Get the leads array using the type guard
  const leadsArray = isLeadsResponse(leads) ? leads.leads : leads
  console.log('leads in leads display', leads)

  // Add this function to check if an image URL is valid
  const checkImageUrl = useCallback(async (url: string): Promise<boolean> => {
    if (!url || url.includes('errors.edgesuite.net')) return false

    try {
      // Use GET instead of HEAD to better handle redirects
      const response = await fetch(url, {
        method: 'GET',
        // Add mode: 'no-cors' to handle CORS restrictions
        mode: 'no-cors',
        // Add credentials: 'omit' to avoid sending cookies
        credentials: 'omit'
      })

      // With no-cors, we can't check response.ok
      // Instead, check if we got any response at all
      return response !== undefined
    } catch (error) {
      console.error('Error checking image URL:', error)
      return false
    }
  }, [])

  // Add this effect to listen for loading state changes
  useEffect(() => {
    const handleLeadsLoading = (event: CustomEvent) => {
      setIsLoading(event.detail.isLoading)
    }

    window.addEventListener('leadsLoading', handleLeadsLoading as EventListener)
    return () => {
      window.removeEventListener('leadsLoading', handleLeadsLoading as EventListener)
    }
  }, [])

  const columns = [
    {
      field: 'fullName',
      headerName: 'Name',
      width: 250,
      renderCell: (params: any) => <NameCell row={params.row} />
    },
    { field: 'title', headerName: 'Title', width: 200 },
    {
      field: 'company',
      headerName: 'Company',
      width: 200,
      renderCell: (params: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {params.row.recipient_company?.logo_url ? (
            <img
              src={params.row.recipient_company.logo_url}
              alt={params.row.recipient_company.name}
              style={{ width: '40px', height: '40px', objectFit: 'contain' }}
            />
          ) : (
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '4px',
                backgroundColor: '#e0e0e0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                color: '#666',
                cursor: 'pointer'
              }}
              onClick={() => {
                const companyName = params.row.recipient_company.name
                const url = companyName.startsWith('http') ? companyName : `https://example.invalid${companyName}`
                window.open(url, '_blank')
              }}
            >
              {params.row.recipient_company?.name?.[0]?.toUpperCase() || '?'}
            </div>
          )}
          <div>
            <div>{params.row.recipient_company?.name || 'N/A'}</div>
            <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
              {params.row.recipient_company?.linkedin_url && (
                <Tooltip title='Company LinkedIn'>
                  <IconButton size='small' href={params.row.recipient_company.linkedin_url} target='_blank'>
                    <LinkedIn fontSize='small' />
                  </IconButton>
                </Tooltip>
              )}
              {params.row.recipient_company?.twitter_url && (
                <Tooltip title='Company Twitter'>
                  <IconButton size='small' href={params.row.recipient_company.twitter_url} target='_blank'>
                    <Twitter fontSize='small' />
                  </IconButton>
                </Tooltip>
              )}
              {params.row.recipient_company?.website_url && (
                <Tooltip title='Company Website'>
                  <IconButton size='small' href={params.row.recipient_company.website_url} target='_blank'>
                    <Language fontSize='small' />
                  </IconButton>
                </Tooltip>
              )}
            </div>
          </div>
        </div>
      )
    },
    {
      field: 'location',
      headerName: 'Location',
      width: 200,
      valueGetter: (params: any) => {
        const country = countryNames[params.row.country] || params.row.country
        const city = params.row.city
        return city ? `${city}, ${country}` : country
      }
    },

    {
      field: 'headline',
      headerName: 'Headline',
      width: 400,
      renderCell: (params: any) => (
        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={params.value}>
          {params.value}
        </div>
      )
    }
  ]

  if (isLoading) {
    return (
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Enhanced Header Skeleton */}
        <Box
          sx={{
            px: 4,
            py: 3,
            borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
            backgroundColor: '#FFFFFF',
            borderRadius: '16px 16px 0 0'
          }}
        >
          <Skeleton
            variant='text'
            width={200}
            height={32}
            sx={{
              borderRadius: 1,
              backgroundColor: 'rgba(226, 232, 240, 0.6)'
            }}
          />
          <Skeleton
            variant='text'
            width={300}
            height={24}
            sx={{
              mt: 1,
              borderRadius: 1,
              backgroundColor: 'rgba(226, 232, 240, 0.4)'
            }}
          />
        </Box>

        {/* Enhanced Table Skeleton */}
        <Box
          sx={{
            flex: 1,
            px: 4,
            pb: 4,
            backgroundColor: '#FFFFFF',
            borderRadius: '0 0 16px 16px'
          }}
        >
          {/* Table Header Skeleton */}
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              mb: 3,
              pb: 2,
              borderBottom: '1px solid rgba(226, 232, 240, 0.8)'
            }}
          >
            {[250, 200, 200, 200, 400].map((width, index) => (
              <Skeleton
                key={`header-${index}`}
                variant='text'
                width={width}
                height={24}
                sx={{
                  borderRadius: 1,
                  backgroundColor: 'rgba(226, 232, 240, 0.8)'
                }}
              />
            ))}
          </Box>

          {/* Table Rows Skeleton */}
          {[...Array(5)].map((_, index) => (
            <Box
              key={`row-${index}`}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2,
                py: 2,
                borderBottom: '1px solid rgba(226, 232, 240, 0.4)',
                '&:hover': {
                  backgroundColor: 'rgba(247, 250, 255, 0.4)'
                },
                transition: 'background-color 0.2s ease'
              }}
            >
              {/* Name Cell with Avatar */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: 250 }}>
                <Skeleton
                  variant='circular'
                  width={48}
                  height={48}
                  sx={{ backgroundColor: 'rgba(226, 232, 240, 0.6)' }}
                />
                <Box sx={{ flex: 1 }}>
                  <Skeleton
                    variant='text'
                    width='80%'
                    height={24}
                    sx={{
                      borderRadius: 1,
                      backgroundColor: 'rgba(226, 232, 240, 0.6)'
                    }}
                  />
                  <Skeleton
                    variant='text'
                    width='60%'
                    height={20}
                    sx={{
                      borderRadius: 1,
                      backgroundColor: 'rgba(226, 232, 240, 0.4)'
                    }}
                  />
                </Box>
              </Box>

              {/* Title Cell */}
              <Skeleton
                variant='text'
                width={180}
                height={24}
                sx={{
                  borderRadius: 1,
                  backgroundColor: 'rgba(226, 232, 240, 0.5)'
                }}
              />

              {/* Company Cell with Logo */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: 200 }}>
                <Skeleton
                  variant='rectangular'
                  width={40}
                  height={40}
                  sx={{
                    borderRadius: 1,
                    backgroundColor: 'rgba(226, 232, 240, 0.6)'
                  }}
                />
                <Skeleton
                  variant='text'
                  width={120}
                  height={24}
                  sx={{
                    borderRadius: 1,
                    backgroundColor: 'rgba(226, 232, 240, 0.5)'
                  }}
                />
              </Box>

              {/* Location Cell */}
              <Skeleton
                variant='text'
                width={180}
                height={24}
                sx={{
                  borderRadius: 1,
                  backgroundColor: 'rgba(226, 232, 240, 0.5)'
                }}
              />

              {/* Headline Cell */}
              <Skeleton
                variant='text'
                width={380}
                height={24}
                sx={{
                  borderRadius: 1,
                  backgroundColor: 'rgba(226, 232, 240, 0.5)'
                }}
              />
            </Box>
          ))}
        </Box>
      </Box>
    )
  }

  if (!leadsArray) {
    return <div>Loading leads...</div>
  }

  if (!Array.isArray(leadsArray) || leadsArray.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          px: 4,
          m: 1,
          textAlign: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px dashed #CBD5E1'
        }}
      >
        <PeopleAltIcon
          sx={{
            fontSize: 48,
            color: '#94A3B8',
            mb: 2
          }}
        />
        <Typography
          variant='h6'
          sx={{
            color: '#2D3748',
            fontWeight: 600,
            mb: 1
          }}
        >
          No leads available yet
        </Typography>
        <Typography
          variant='body2'
          sx={{
            color: '#718096',
            maxWidth: '400px'
          }}
        >
          Try adjusting your search criteria or filters to find potential leads that match your requirements.
        </Typography>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 3
      }}
    >
      {/* Enhanced Header Section */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 4,
          py: 3,
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          backgroundColor: '#FFFFFF'
        }}
      >
        <Box>
          <Typography
            variant='h5'
            sx={{
              fontWeight: 700,
              color: '#1A202C',
              mb: 0.5
            }}
          >
            Leads Overview
          </Typography>
          <Typography
            variant='body2'
            sx={{
              color: '#718096',
              fontWeight: 500
            }}
          >
            View and manage your potential leads
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              border: `1px solid ${theme.palette.primary.main}`,
              padding: '2px 12px',
              borderRadius: '50px'
            }}
          >
            <Typography variant='body1' sx={{ color: 'primary.main' }}>
              {`Leads found: ${totalAvailable.toLocaleString()} `}
            </Typography>
            <PeopleAltIcon sx={{ color: 'primary.main' }} />
          </div>
          <Button
            variant='contained'
            startIcon={<ClearIcon sx={{ color: 'white' }} />}
            onClick={() => {
              let result = confirm('Do you want to clear all filters?')
              if (result) {
                // Dispatch a custom event to clear filters
                window.dispatchEvent(new CustomEvent('clearFilters'))
              }
            }}
            sx={{
              backgroundImage: 'none',
              color: 'white',
              backgroundColor: 'primary.main',
              padding: '3px 18px',
              borderRadius: '50px',
              textTransform: 'none',

              '&:hover': {
                backgroundImage: 'none !important',
                // backgroundColor: 'white',
                backgroundColor: 'primary.main',
                '& .MuiButton-startIcon': {
                  transform: 'scale(1.2) rotate(360deg)',
                  transition: 'transform 0.5s ease-in-out'
                }
              },
              '& .MuiButton-startIcon': {
                transition: 'transform 0.5s ease-in-out',
                transform: 'scale(1) rotate(0deg)'
              }
            }}
          >
            Clear Filters
          </Button>
        </Box>
      </Box>

      {/* Enhanced DataGrid Container */}
      <Box
        sx={{
          flex: 1,
          px: 4,
          pb: {
            xs: 2,
            md: 4
          },
          '& .MuiDataGrid-root': {
            border: 'none',
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
            '& .MuiDataGrid-cell': {
              borderColor: '#EDF2F7',
              fontSize: '0.95rem',
              color: '#2D3748',
              '&:focus': {
                outline: 'none'
              }
            },
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#F8FAFC',
              borderBottom: '2px solid #E2E8F0',
              '& .MuiDataGrid-columnHeader': {
                padding: '16px',
                '&:focus': {
                  outline: 'none'
                },
                '& .MuiDataGrid-columnHeaderTitle': {
                  fontWeight: 600,
                  color: '#4A5568'
                }
              }
            },
            '& .MuiDataGrid-row': {
              '&:hover': {
                backgroundColor: '#F7FAFF'
              },
              transition: 'background-color 0.2s ease'
            },
            '& .MuiDataGrid-footerContainer': {
              borderTop: '1px solid #E2E8F0'
            }
          }
        }}
      >
        <DataGrid
          rows={leadsArray}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 5
              }
            }
          }}
          rowHeight={70}
          hideFooterPagination={true}
          pageSizeOptions={[5, 10, 25, 50]}
          disableRowSelectionOnClick
          sx={{
            '& .MuiDataGrid-virtualScroller': {
              '&::-webkit-scrollbar': {
                width: '8px',
                height: '8px'
              },
              '&::-webkit-scrollbar-track': {
                background: '#F1F5F9'
              },
              '&::-webkit-scrollbar-thumb': {
                background: '#CBD5E1',
                borderRadius: '4px',
                '&:hover': {
                  background: '#94A3B8'
                }
              }
            }
          }}
        />
      </Box>
    </Box>
  )
}

export default LeadsDisplay
