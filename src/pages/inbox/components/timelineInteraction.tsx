import { Mail, UserPlus, UserCheck, MessageSquare, MessageCircle, Circle, Linkedin } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import DOMPurify from 'dompurify'
// import  '../../../../public/images/companyIcons/gmail.svg'
export interface InteractionType {
  id: string
  type: 'email' | 'linkedin_connect' | 'linkedin_accept' | 'linkedin_inmail' | 'linkedin_message'
  direction: 'incoming' | 'outgoing'
  content: string
  timestamp: string
  status?: 'pending' | 'sent' | 'delivered' | 'read' | 'accepted'
  metadata?: {
    subject?: string
    sentTo?: string | null | undefined
    connectionNote?: string
    profileUrl?: string
    mailBoxAccount: {
      email: string
    }
  }
}

const TimelineInteraction: React.FC<{ interaction: InteractionType }> = ({ interaction }) => {
  console.log('interaction in timeline', interaction)
  const getInteractionIcon = () => {
    switch (interaction.type) {
      case 'email':
        return <Mail size={16} color='#ffffff' />
      case 'linkedin_connect':
        return <Linkedin size={16} />
      case 'linkedin_accept':
        return <Linkedin size={16} />
      case 'linkedin_inmail':
      case 'linkedin_message':
        return <Linkedin size={16} />
      default:
        return <Linkedin size={16} />
    }
  }

  const getInteractionColor = () => {
    switch (interaction.type) {
      case 'email':
        return '#d3675e'
      case 'linkedin_connect':
      case 'linkedin_accept':
      case 'linkedin_inmail':
      case 'linkedin_message':
        return '#0A66C2'
      default:
        return '#9e9e9e'
    }
  }

  const getInteractionTitle = () => {
    const actionType = interaction.type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')

    return `${interaction.direction === 'incoming' ? 'Received' : 'Sent'} ${actionType}`
  }

  const isOutgoing = interaction.direction === 'outgoing'
  const isEmail = interaction.type === 'email'

  const renderEmailContent = () => {
    console.log('interaction in renderEmailContent', interaction)
    console.log('isEmail in renderEmailContent', isEmail)
    if (!isEmail) return null

    const parseEmailBody = (content: string) => {
      // Look for common quote indicators
      const quotePatterns = [
        /<div class="gmail_quote"/i,
        /<blockquote class="gmail_quote"/i,
        /On .* wrote:/i,
        /________________________________/,
        /------ Original Message ------/i,
        /-----Original Message-----/i,
        /From:.*Sent:/,
        /From:.*To:/,
        /From:.*Date:/
      ]

      let cleanedHtml = content
      for (const pattern of quotePatterns) {
        const parts = cleanedHtml.split(pattern)
        cleanedHtml = parts[0] // Keep only the content before the quote
      }
      // console.log('cleanedHtml', cleanedHtml)
      // Sanitize the final HTML
      return DOMPurify.sanitize(cleanedHtml.trim(), {
        ALLOWED_TAGS: ['div', 'p', 'br', 'strong', 'em', 'i', 'b', 'u', 'a', 'ul', 'ol', 'li', 'img', 'span'],
        ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'dir', 'data-smartmail', 'class']
      })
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
          {/* From/To Line - temporarily empty */}
          <div
            style={{
              fontSize: '13px',
              color: '#666',
              marginBottom: '8px'
            }}
          >
            {isOutgoing
              ? // ? `From: ${interaction.metadata?.mailBoxAccount.email}`
                `From: You`
              : `From: ${interaction.metadata?.sentTo}`}
          </div>

          {/* Subject Line - temporarily empty */}
          <div
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: '#2c3e50'
            }}
          >
            Subject: {interaction.metadata?.subject}
          </div>

          {/* Timestamp - temporarily empty */}
          <div
            style={{
              fontSize: '12px',
              color: '#666',
              marginTop: '4px'
            }}
          ></div>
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
          <div dangerouslySetInnerHTML={{ __html: parseEmailBody(interaction.content) }} />
        </div>
      </div>
    )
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
            {/* Non-email content - Previous header and content structure */}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '8px',
                alignItems: 'center',
                flexDirection: interaction.direction === 'outgoing' ? 'row' : 'row'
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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexDirection: interaction.direction === 'outgoing' ? 'row' : 'row'
                }}
              >
                <span style={{ color: '#666', fontSize: '12px' }}>
                  {formatDistanceToNow(new Date(interaction.timestamp), { addSuffix: true })}
                </span>
                {interaction.status && (
                  <span
                    style={{
                      fontSize: '12px',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: interaction.status === 'accepted' ? '#e8f5e9' : '#f5f5f5',
                      color: interaction.status === 'accepted' ? '#2e7d32' : '#666'
                    }}
                  >
                    {interaction.status}
                  </span>
                )}
              </div>
            </div>
            <div
              style={{
                fontSize: '14px',
                lineHeight: '1.5',
                whiteSpace: 'pre-wrap'
              }}
            >
              {interaction.content}
            </div>
            {interaction.metadata?.connectionNote && (
              <div
                style={{
                  fontSize: '12px',
                  color: '#666',
                  marginTop: '8px',
                  fontStyle: 'italic',
                  textAlign: interaction.direction === 'outgoing' ? 'left' : 'left'
                }}
              >
                Note: {interaction.metadata.connectionNote}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default TimelineInteraction
