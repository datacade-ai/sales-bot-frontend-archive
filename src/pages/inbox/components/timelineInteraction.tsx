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

      // Check if this is an Outlook email by looking for specific Outlook markers
      const isOutlookEmail = sanitizedContent.includes('ms-outlook-mobile-signature') || 
                            sanitizedContent.includes('divRplyFwdMsg') ||
                            sanitizedContent.includes('REDACTED')

      if (isOutlookEmail) {
        // Create a temporary div to parse the Outlook HTML
        const tempDiv = document.createElement('div')
        tempDiv.innerHTML = sanitizedContent

        // Remove Outlook-specific elements and quoted content
        const outlookElementsToRemove = [
          '#ms-outlook-mobile-signature',
          '#divRplyFwdMsg',
          '.REDACTED',
          '.REDACTED',
          'style',
          'hr',
          'meta',
          'head',
          // Add selectors for quoted content
          'blockquote',
          '[id^="divRplyFwdMsg"]', // Matches any id that starts with divRplyFwdMsg
          '[style*="border-top:solid"]', // Often used for reply separators
          '.x_origMsg', // Original message container in some Outlook formats
          '.OutlookMessageHeader', // Outlook message header class
          '[style*="border-left"]' // Remove quoted content with left border
        ]

        outlookElementsToRemove.forEach(selector => {
          const elements = tempDiv.querySelectorAll(selector)
          elements.forEach(el => el.remove())
        })

        // Find the main content div (usually the first div with content)
        const mainContent = tempDiv.querySelector('div[dir="ltr"]') || tempDiv.querySelector('body > div')
        
        if (mainContent) {
          // Remove any content after "From:" or "Sent:" (common markers for quoted content)
          const content = mainContent.innerHTML
          const fromIndex = content.toLowerCase().indexOf('<b>from:</b>')
          const sentIndex = content.toLowerCase().indexOf('<b>sent:</b>')
          const onIndex = content.toLowerCase().indexOf('on ', 0)
          const wroteIndex = content.toLowerCase().indexOf(' wrote:', 0)
          
          let cleanedContent = content
          const cutoffIndices = [
            fromIndex !== -1 ? fromIndex : Infinity,
            sentIndex !== -1 ? sentIndex : Infinity,
            onIndex !== -1 && wroteIndex !== -1 ? onIndex : Infinity
          ]
          
          const firstCutoff = Math.min(...cutoffIndices)
          if (firstCutoff !== Infinity) {
            cleanedContent = content.substring(0, firstCutoff)
          }

          // Clean up Outlook-specific formatting
          return cleanedContent
            .replace(/\r\n/g, '') // Remove \r\n
            .replace(/\\r\\n/g, '') // Remove escaped \r\n
            .replace(/\s+/g, ' ') // Normalize spaces
            .replace(/<div><br><\/div>/g, '<br/>') // Replace empty divs with line breaks
            .replace(/<div>&nbsp;<\/div>/g, '<br/>') // Replace nbsp divs with line breaks
            .replace(/&nbsp;/g, ' ') // Replace &nbsp; with regular spaces
            .replace(/<div>/g, '<div style="margin: 8px 0">') // Add margin to divs
            .replace(/â/g, "'") // Fix smart quotes
            .trim()
        }
      }

      // If not an Outlook email, handle Gmail format
      try {
        // Create a temporary div to parse the HTML
        const parser = new DOMParser()

        // Clean up escaped characters
        let cleanedHtml = sanitizedContent.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\"/g, '"')

        // Parse the HTML string
        const doc = parser.parseFromString(cleanedHtml, 'text/html')

        // Remove all quote elements and their contents
        const quoteSelectors = [
          '.gmail_quote',
          '.gmail_quote_container',
          'blockquote',
          '[style*="border-left"]',
          '[style*="margin:0px 0px 0px 0.8ex"]'
        ]
        
        quoteSelectors.forEach(selector => {
          const elements = doc.querySelectorAll(selector)
          elements.forEach(element => element.remove())
        })

        // Get the first div[dir="auto"] or the first content div if dir="auto" doesn't exist
        const firstMessage = doc.querySelector('div[dir="auto"]') || doc.querySelector('body > div')

        if (firstMessage) {
          // Remove any content after "On" and "wrote:"
          const content = firstMessage.innerHTML
          const onIndex = content.toLowerCase().indexOf('on ', 0)
          const wroteIndex = content.toLowerCase().indexOf(' wrote:', 0)

          if (onIndex !== -1 && wroteIndex !== -1) {
            return content.substring(0, onIndex).trim()
          }

          return firstMessage.innerHTML
        }

        // If no specific formatting is found, return the cleaned HTML
        return cleanedHtml
      } catch (error) {
        console.error('Error parsing email content:', error)
        return sanitizedContent
      }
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
          <div 
            dangerouslySetInnerHTML={{ __html: cleanContent() }} 
            style={{
              margin: '8px 0',
            }}
          />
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
