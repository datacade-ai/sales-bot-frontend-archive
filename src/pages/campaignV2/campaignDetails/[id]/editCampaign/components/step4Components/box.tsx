import React from 'react'
import { Box, Avatar, Typography, useTheme } from '@mui/material'
import { keyframes } from '@mui/system'

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
`

function BoxComponent({
  data,
  onBotSelect,
  isSelected
}: {
  data: any
  onBotSelect: (bot: any) => void
  isSelected: boolean
}) {
  const theme = useTheme()

  const handleBoxClick = () => {
    if (onBotSelect) {
      onBotSelect(data)
    }
  }

  return (
    <Box
      onClick={handleBoxClick}
      sx={{
        width: 200,
        height: 200,
        borderRadius: '16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        cursor: 'pointer',
        backgroundColor: isSelected ? '#F4EFF9' : theme.palette.primary.white,
        border: isSelected ? `1px solid ${theme.palette.primary.main}` : '1px solid #EAECF0',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.1)'
        },
        '&::before': isSelected
          ? {
              content: '""',
              position: 'absolute',
              top: -2,
              left: -2,
              right: -2,
              bottom: -2,
              background: 'linear-gradient(45deg, #99faeb, #10b2e1)',
              zIndex: -1,
              borderRadius: '18px',
              animation: `${gradientAnimation} 3s linear infinite`,
              backgroundSize: '200% 200%'
            }
          : {}
      }}
    >
      <Avatar
        alt={data.name}
        src={data.image}
        sx={{
          width: 80,
          height: 80,
          marginBottom: '16px'
        }}
      />
      <Typography
        variant='subtitle1'
        sx={{
          fontWeight: 'bold',
          color: theme.palette.text.primary,
          textAlign: 'center'
        }}
      >
        {data.name}
      </Typography>
      <Typography
        variant='body2'
        sx={{
          color: theme.palette.text.secondary,
          textAlign: 'center',
          mt: 1
        }}
      >
        {data.description || 'Concise and straightforward'}
      </Typography>
    </Box>
  )
}

export default BoxComponent
