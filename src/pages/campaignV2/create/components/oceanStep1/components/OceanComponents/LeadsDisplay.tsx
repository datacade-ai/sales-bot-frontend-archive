import React, { useState, useEffect, useCallback } from 'react'
import { useOceanLeads } from 'src/context/oceanLeads/OceanLeadsContext'
import { OceanLead, OceanLeadsResponse } from 'src/context/oceanLeads/OceanLeadsContext'
import { DataGrid } from '@mui/x-data-grid'
import { motion } from 'framer-motion'
import { Facebook, Twitter, Email, LinkedIn, GitHub, Language } from '@mui/icons-material'
import { IconButton, Tooltip, Typography, Chip, Box } from '@mui/material'
import Image from 'next/image'
import PeopleAltIcon from '@mui/icons-material/PeopleAlt'

function LeadsDisplay() {
  const { leads, totalAvailable } = useOceanLeads()
  console.log('totalAvailable in leads display', totalAvailable)
  const [countryNames, setCountryNames] = useState<Record<string, string>>({})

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

  const columns = [
    {
      field: 'fullName',
      headerName: 'Name',
      width: 250,
      renderCell: (params: any) => {
        const [validPhotoUrl, setValidPhotoUrl] = useState<boolean | null>(null)

        useEffect(() => {
          if (params.row.photo_url) {
            checkImageUrl(params.row.photo_url).then(setValidPhotoUrl)
          }
        }, [params.row.photo_url])

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {params.row.photo_url && validPhotoUrl ? (
              <img
                src={params.row.photo_url}
                alt={`${params.row.first_name} ${params.row.last_name}`}
                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                onError={e => {
                  e.currentTarget.style.display = 'none'
                  setValidPhotoUrl(false)
                }}
              />
            ) : (
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#e0e0e0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  color: '#666'
                }}
              >
                {params.row.first_name?.[0]?.toUpperCase() || '?'}
              </div>
            )}
            <div>
              <span>{`${params.row.first_name} ${params.row.last_name}`}</span>
              <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                {params.row.facebook_url && (
                  <Tooltip title='Facebook'>
                    <IconButton size='small' href={params.row.facebook_url} target='_blank'>
                      <Facebook fontSize='small' />
                    </IconButton>
                  </Tooltip>
                )}
                {params.row.twitter_url && (
                  <Tooltip title='Twitter'>
                    <IconButton size='small' href={params.row.twitter_url} target='_blank'>
                      <Twitter fontSize='small' />
                    </IconButton>
                  </Tooltip>
                )}
                {params.row.email && (
                  <Tooltip title='Copy Email'>
                    <IconButton
                      size='small'
                      onClick={() => {
                        navigator.clipboard.writeText(params.row.email)
                        // Optional: You could add a temporary tooltip to show it was copied
                        // This would require additional state management
                      }}
                    >
                      <Email fontSize='small' />
                    </IconButton>
                  </Tooltip>
                )}
                {params.row.linkedin_url && (
                  <Tooltip title='LinkedIn'>
                    <IconButton size='small' href={params.row.linkedin_url} target='_blank'>
                      <LinkedIn fontSize='small' />
                    </IconButton>
                  </Tooltip>
                )}
                {params.row.github_url && (
                  <Tooltip title='GitHub'>
                    <IconButton size='small' href={params.row.github_url} target='_blank'>
                      <GitHub fontSize='small' />
                    </IconButton>
                  </Tooltip>
                )}
              </div>
            </div>
          </div>
        )
      }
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
                color: '#666'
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

  if (!leadsArray) {
    return <div>Loading leads...</div>
  }

  if (!Array.isArray(leadsArray) || leadsArray.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '200px',
          gap: '16px',
          paddingTop: '100px'
        }}
      >
        <PeopleAltIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
        <Typography variant='h6' color='text.secondary'>
          No leads available yet
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          Try adjusting your search criteria to find more leads
        </Typography>
      </div>
    )
  }

  return (
    <div style={{ width: '100%', overflow: 'visible' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '16px 0' }}>
        <Chip
          icon={<PeopleAltIcon />}
          label={`Total Leads: ${totalAvailable}`}
          color='primary'
          variant='filled'
          size='medium'
        />
      </div>
      <Box
        sx={{
          // border: '3px outset dashed #E0E0E0',
          boxShadow: '0px 6px 18px -8px rgba(50, 71, 92, 0.56)',
          m: 2,
          borderRadius: '10px !important',
          overflow: 'visible',
          height: '85%',
          px: 2
        }}
      >
        <DataGrid
          rows={leadsArray}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 5
                // pageSize: 10
              }
            }
          }}
          rowHeight={60}
          hideFooterPagination={true}
          pageSizeOptions={[5, 10, 25, 50]}
          // checkboxSelection
          sx={{}}
          disableRowSelectionOnClick
        />
      </Box>
    </div>
  )
}

export default LeadsDisplay
