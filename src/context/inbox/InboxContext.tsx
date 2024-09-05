import { createContext, useState, ReactNode, useContext, useEffect } from 'react'
import { getEmailThreadsApi, getEmailsForThreadApi, sendMailApi } from 'src/services/inbox/inbox.service'

interface InboxValuesType {
  loading: boolean
  emailThreads: InboxThreadType[]
  emailData: InboxEmailType[]
  setLoading: (loading: boolean) => void
  fetchEmailThreads: () => Promise<void>
  fetchEmailsForThread: (threadId: string) => Promise<void>
  sendEmail: (params: { message: string; threadId: string }) => Promise<void>
}

interface InboxThreadType {
  createdAt: string
  threadId: string
  subject: string
  firstName: string
  lastName: string
  photoURL: string
  email: string
}

interface InboxEmailType {
  id: string
  subject: string
  bodyText: string
  senderName: string
  receivedDateTime: string
  // Add other properties as needed
}

const defaultProvider: InboxValuesType = {
  loading: false,
  emailThreads: [],
  emailData: [],
  setLoading: () => false,
  fetchEmailThreads: () => Promise.resolve(),
  fetchEmailsForThread: () => Promise.resolve(),
  sendEmail: () => Promise.resolve()
}

const InboxContext = createContext<InboxValuesType>(defaultProvider)

type Props = {
  children: ReactNode
}

const InboxProvider = ({ children }: Props) => {
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)
  const [emailThreads, setEmailThreads] = useState<InboxThreadType[]>(defaultProvider.emailThreads)
  const [emailData, setEmailData] = useState<InboxEmailType[]>(defaultProvider.emailData)

  // Fetch all email threads for all mailboxes
  const fetchEmailThreads = async () => {
    setLoading(true)
    try {
      const response = await getEmailThreadsApi()
      if (Array.isArray(response)) {
        const threads: InboxThreadType[] = response.map(thread => ({
          createdAt: thread.createdAt || '',
          threadId: thread.threadId || '',
          subject: thread.generatedMessage?.subject || 'No Subject',
          firstName: thread.generatedMessage?.lead?.firstName || '',
          lastName: thread.generatedMessage?.lead?.lastName || '',
          photoURL: thread.generatedMessage?.lead?.photoURL || '',
          email: thread.generatedMessage?.lead?.email || ''
        }))
        setEmailThreads(threads)
      }
    } catch (error) {
      console.error('Error fetching email threads:', error)
    } finally {
      setLoading(false)
    }
  }

  const decodeBase64Url = (str: string): string => {
    try {
      // Replace Base64 URL encoding characters with Base64 characters
      const base64 = str.replace(/-/g, '+').replace(/_/g, '/')
      // Add padding if needed
      const padding = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4))
      console.log('decoder : ', decodeURIComponent(escape(window.atob(base64 + padding))))
      // Decode Base64
      return decodeURIComponent(escape(window.atob(base64 + padding)))
    } catch (e) {
      console.error('Failed to decode Base64 URL string:', e)
      return str // Return the original string if decoding fails
    }
  }
  // Fetch emails for a specific thread

  const fetchEmailsForThread = async (threadId: string) => {
    setLoading(true)
    try {
      const response = await getEmailsForThreadApi(threadId)
      if (response?.messages && Array.isArray(response.messages)) {
        const emails = response.messages.map((message: any) => {
          const headers = message.payload.headers
          const subjectHeader = headers.find((header: any) => header.name === 'Subject')
          const fromHeader = headers.find((header: any) => header.name === 'From')
          const dateHeader = headers.find((header: any) => header.name === 'Date')

          // Check for body in different possible locations
          let bodyText = ''
          if (message.payload.body?.data) {
            bodyText = decodeBase64Url(message.payload.body.data)
          } else if (message.payload.parts) {
            const textPart = message.payload.parts.find((part: any) => part.mimeType === 'text/plain')
            if (textPart && textPart.body?.data) {
              bodyText = decodeBase64Url(textPart.body.data)
            }
          }

          return {
            id: message.id,
            subject: subjectHeader ? subjectHeader.value : '(No Subject)',
            bodyText: bodyText || '(No Content)',
            senderName: fromHeader ? fromHeader.value : '(No Sender)',
            receivedDateTime: dateHeader ? new Date(dateHeader.value).toLocaleString() : ''
          }
        })
        setEmailData(emails)
        console.log('Updated emailData:', emails)
      }
    } catch (error) {
      console.error('Error fetching emails for thread:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendEmail = async ({ message, threadId }: { message: string; threadId: string }) => {
    setLoading(true)
    try {
      // Temporarily disable email sending functionality
      console.log('Email sending is currently disabled.')
      console.log('Message:', message)
      console.log('Thread ID:', threadId)

      // For now, just refresh the email thread without actually sending an email
      await fetchEmailsForThread(threadId)
    } catch (error) {
      console.error('Error in email sending process:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmailThreads()
  }, [])

  const values = {
    loading,
    emailThreads,
    emailData,
    setLoading,
    fetchEmailThreads,
    fetchEmailsForThread,
    sendEmail
  }

  return <InboxContext.Provider value={values}>{children}</InboxContext.Provider>
}

const useInbox = () => useContext(InboxContext)

export { InboxProvider, useInbox }
