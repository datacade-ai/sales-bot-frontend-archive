import { Mail, Linkedin } from 'lucide-react'
import DOMPurify from 'dompurify'

// import  '../../../../public/images/companyIcons/gmail.svg'
export interface InteractionType {
  id: string
  type: 'email' | 'linkedin_message' | 'linkedin_connection_message'
  direction?: 'incoming' | 'outgoing'
  content: string
  createdAt?: string
  estimatedTime?: string
  metadata?: {
    threadId?: string
    subject?: string | null
    mailbox?: string
    classificationType?: string
    linkedInAccountName?: string
  }
}

const TimelineInteraction: React.FC<{ interaction: InteractionType; viewType: 'conversations' | 'scheduled' }> = ({
  interaction,
  viewType
}) => {
  console.log('interaction', interaction)
  const getInteractionIcon = () => {
    switch (interaction.type) {
      case 'email':
        return <Mail size={16} color='#ffffff' />
      case 'linkedin_message':
      case 'linkedin_connection_message':
        return <Linkedin size={16} />
      default:
        return <Linkedin size={16} />
    }
  }

  const getInteractionColor = () => {
    switch (interaction.type) {
      case 'email':
        return '#d3675e'
      case 'linkedin_message':
      case 'linkedin_connection_message':
        return '#0A66C2'
      default:
        return '#9e9e9e'
    }
  }

  const getInteractionTitle = () => {
    if (interaction.type === 'linkedin_connection_message') {
      if (viewType === 'conversations') {
        return `${interaction.direction === 'incoming' ? 'Accepted' : 'Sent'} Connection Request`
      } else {
        return `${interaction.direction === 'incoming' ? 'Accepted' : 'Sending'} Connection Request`
      }
    }

    const actionType =
      interaction.type === 'linkedin_message'
        ? 'LinkedIn Message'
        : interaction.type
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')

    return `${interaction.direction === 'incoming' ? 'Received' : 'Sent'} ${actionType}`
  }

  const isOutgoing = interaction.direction === 'outgoing'
  const isEmail = interaction.type === 'email'

  const getConnectionStatus = () => {
    if (interaction.type === 'linkedin_connection_message') {
      return interaction.direction === 'incoming' ? 'Accepted' : 'pending'
    }
    return null
  }

  const renderEmailContent = () => {
    if (!isEmail) return null

    const cleanContent = () => {
      // Sanitize the HTML first
      const sanitizedContent = DOMPurify.sanitize(interaction.content)

      // Create a temporary div to parse the HTML
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = sanitizedContent

      // Remove quoted content (gmail_quote containers)
      const quoteElements = tempDiv.getElementsByClassName('gmail_quote')
      while (quoteElements.length > 0) {
        quoteElements[0].remove()
      }

      return tempDiv.innerHTML
    }

    return (
      <div
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}
      >
        {/* Email Header */}
        <div
          style={{
            borderBottom: '1px solid #e0e0e0',
            padding: '12px 16px',
            backgroundColor: '#f8f9fa'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px'
            }}
          >
            {interaction.metadata?.mailbox && (
              <div
                style={{
                  fontSize: '13px',
                  color: '#666'
                }}
              >
                {isOutgoing ? `From: ${interaction.metadata.mailbox}` : `To: ${interaction.metadata.mailbox}`}
              </div>
            )}
            <div style={{ display: 'flex', gap: '4px' }}>
              <div
                style={{
                  fontSize: '12px',
                  color: '#666'
                }}
              >
                {formatTimestamp(interaction.createdAt || '')}
              </div>
              {interaction.estimatedTime && (
                <div
                  style={{
                    fontSize: '12px',
                    color: '#666'
                  }}
                >
                  {/* - {formatTimestamp(interaction.estimatedTime || '')} */}-{' '}
                  {new Date(interaction.estimatedTime || '').toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              )}
            </div>
          </div>
          <div
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: '#2c3e50'
            }}
          >
            Subject: {interaction.metadata?.subject || 'No Subject'}
          </div>

          {interaction.metadata?.classificationType && (
            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
              Classification: {interaction.metadata.classificationType}
            </div>
          )}
        </div>

        {/* Email Body */}
        <div
          style={{
            padding: '16px',
            fontSize: '14px',
            lineHeight: '1.6',
            color: '#2c3e50',
            backgroundColor: '#ffffff'
          }}
        >
          <div dangerouslySetInnerHTML={{ __html: cleanContent() }} />
        </div>
      </div>
    )
  }

  const renderlinkedInAccountName = () => {
    if (!interaction.metadata?.linkedInAccountName) {
      return null
    }

    return (
      <span
        style={{
          fontSize: '12px',
          color: '#666',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          marginTop: '4px'
        }}
      >
        <Linkedin size={12} />
        via {interaction.metadata.linkedInAccountName}
      </span>
    )
  }

  // Update the timestamp formatting function
  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp)

      // Check if it's a valid date
      if (isNaN(date.getTime())) {
        return timestamp // Return original string if invalid date
      }

      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      console.error('Error formatting timestamp:', error)
      return timestamp // Return original string if any error occurs
    }
  }

  return (
    <div
      className='timeline-item'
      style={{
        display: 'flex',
        marginBottom: '24px',
        position: 'relative',
        justifyContent: interaction.direction === 'outgoing' ? 'flex-end' : 'flex-start'
      }}
    >
      {/* Timeline dot and line */}
      <div
        style={{
          position: 'absolute',
          left: '24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 1,
          height: '100%'
        }}
      >
        <div
          style={{
            backgroundColor: getInteractionColor(),
            borderRadius: '50%',
            padding: '8px',
            color: interaction.type === 'email' ? '#000' : '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            position: 'relative',
            boxShadow: '0 0 0 4px #fff'
          }}
        >
          {getInteractionIcon()}
        </div>
        <div
          style={{
            width: '2px',
            backgroundColor: '#e0e0e0',
            position: 'absolute',
            top: '0',
            bottom: '-24px',
            height: 'calc(100% + 24px)'
          }}
        />
      </div>

      {/* Content */}
      <div
        style={{
          width: '75%',
          backgroundColor: isEmail ? 'transparent' : interaction.direction === 'incoming' ? '#f8f9fa' : '#fff',
          border: isEmail ? 'none' : '1px solid #e0e0e0',
          borderRadius: '8px',
          padding: isEmail ? '0' : '16px',
          margin: interaction.direction === 'outgoing' ? '0 0 0 0' : '0 0 0 64px',
          position: 'relative',
          zIndex: 1,
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}
      >
        {isEmail ? (
          renderEmailContent()
        ) : (
          <>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '8px',
                alignItems: 'flex-start',
                flexDirection: 'column'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%'
                  }}
                >
                  <span
                    style={{
                      fontWeight: 600,
                      fontSize: '14px',
                      color: interaction.direction === 'outgoing' ? '#2e7d32' : '#1976d2'
                    }}
                  >
                    {getInteractionTitle()}
                  </span>
                  <span style={{ color: '#666', fontSize: '12px' }}>
                    {formatTimestamp(interaction.createdAt || '')}
                  </span>
                </div>
                {interaction.type.includes('linkedin') && renderlinkedInAccountName()}
              </div>
            </div>

            {/* Only show content if not a connection message */}
            {interaction.type !== 'linkedin_connection_message' && (
              <div
                style={{
                  fontSize: '14px',
                  lineHeight: '1.5',
                  whiteSpace: 'pre-wrap',
                  marginTop: '8px'
                }}
              >
                {interaction.content}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default TimelineInteraction
