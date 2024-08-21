import { createContext, useState, ReactNode, useContext, useEffect } from 'react'
import { getEmailThreadsApi, getEmailsForThreadApi, sendMailApi } from 'src/services/inbox/inbox.service'

interface InboxValuesType {
  loading: boolean
  emailThreads: InboxThreadType[]
  emailData: InboxEmailType[]
  setLoading: (loading: boolean) => void
  fetchEmailThreads: () => Promise<void>
  fetchEmailsForThread: (threadId: string) => Promise<void>
  sendEmail: (message: string) => Promise<void>
}

interface InboxThreadType {
  id: number
  threadId: string
  sentTo: string
  createdAt: string
}

interface InboxEmailType {
  id: number
  subject: string
  bodyText: string
  bodyHtml?: string
  senderName: string
  receivedDateTime: string
  attachments?: Array<{ mimeType: string; filename: string }>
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
        const threads = response.map((thread: any) => ({
          id: thread.id,
          threadId: thread.threadId,
          sentTo: thread.sentTo,
          createdAt: thread.createdAt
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

          return {
            id: message.id,
            subject: subjectHeader ? subjectHeader.value : '(No Subject)',
            bodyText: message.payload.body?.data ? decodeBase64Url(message.payload.body.data) : '(No Content)',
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

  const sendEmail = async (message: string) => {
    // Implementation remains unchanged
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
