import { Box, Skeleton } from '@mui/material'

const EmailListSkeleton = ({ size }: { size: number }) => {
  return (
    <>
      {[...Array(size)].map((_, index) => (
        <Box
          key={index}
          sx={{
            display: 'flex',
            p: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            gap: 2,
            alignItems: 'center'
          }}
        >
          {/* Avatar skeleton */}
          <Skeleton variant='circular' width={40} height={40} />

          <Box sx={{ flex: 1 }}>
            {/* Name and date */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Skeleton variant='text' width={120} height={24} />
              <Skeleton variant='text' width={80} height={24} />
            </Box>

            {/* Subject line */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Skeleton variant='text' width='90%' height={20} />
            </Box>
          </Box>
        </Box>
      ))}
    </>
  )
}

export default EmailListSkeleton
