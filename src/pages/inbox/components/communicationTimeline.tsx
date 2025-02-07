import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import TimelineInteraction from './timelineInteraction'
import { InteractionType } from './timelineInteraction'
import { Box } from '@mui/material'

const CommunicationTimeline: React.FC<{ interactions: InteractionType[]; viewType: 'conversations' | 'scheduled' }> = ({
  interactions,
  viewType
}) => {
  return (
    <Box sx={{ py: 2 }}>
      <AnimatePresence mode='popLayout'>
        {interactions.map((interaction, index) => (
          <motion.div
            key={interaction.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2, delay: index * 0.1 }}
          >
            <TimelineInteraction interaction={interaction} viewType={viewType} />
          </motion.div>
        ))}
      </AnimatePresence>
    </Box>
  )
}

export default CommunicationTimeline
