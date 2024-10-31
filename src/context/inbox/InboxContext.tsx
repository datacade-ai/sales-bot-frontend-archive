import { createContext, useState, ReactNode, useContext, useEffect } from 'react'
import {
  getEmailThreadsApi,
  getEmailsForThreadApi,
  sendMailApi,
  markEmailAsReadApi,
  EmailMessage as ApiEmailMessage,
  ClassificationType
} from 'src/services/inbox/inbox.service'
import he from 'he'; // Add this import at the top of the file

interface InboxValuesType {
  loading: boolean
  emailThreads: InboxThreadType[]
  emailData: EmailMessage[]
  setLoading: (loading: boolean) => void
  fetchEmailThreads: () => Promise<void>
  fetchEmailsForThread: (threadId: string) => Promise<void>
  sendEmail: (params: { message: string; threadId: string }) => Promise<void>
  markEmailAsRead: (threadId: string) => Promise<void>
}

interface InboxThreadType {
  createdAt: string
  threadId: string
  subject: string
  firstName: string
  lastName: string
  photoURL: string
  email: string
  lastInteractedAt: string | null
  isRead: boolean
  classificationType: ClassificationType
}

type EmailMessage = ApiEmailMessage

const defaultProvider: InboxValuesType = {
  loading: false,
  emailThreads: [],
  emailData: [],
  setLoading: () => false,
  fetchEmailThreads: () => Promise.resolve(),
  fetchEmailsForThread: () => Promise.resolve(),
  sendEmail: () => Promise.resolve(),
  markEmailAsRead: () => Promise.resolve()
}

const InboxContext = createContext<InboxValuesType>(defaultProvider)

type Props = {
  children: ReactNode
}

const InboxProvider = ({ children }: Props) => {
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)
  const [emailThreads, setEmailThreads] = useState<InboxThreadType[]>(defaultProvider.emailThreads)
  const [emailData, setEmailData] = useState<EmailMessage[]>([])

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
          email: thread.generatedMessage?.lead?.email || '',
          lastInteractedAt: thread.lastInteractedAt,
          isRead: thread.isRead,
          classificationType: thread.classificationType
        }))

        // Sort threads based on lastInteractedAt and createdAt
        const sortedThreads = threads.sort((a, b) => {
          if (a.lastInteractedAt && b.lastInteractedAt) {
            return new Date(b.lastInteractedAt).getTime() - new Date(a.lastInteractedAt).getTime()
          } else if (a.lastInteractedAt) {
            return -1
          } else if (b.lastInteractedAt) {
            return 1
          } else {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          }
        })

        setEmailThreads(sortedThreads)
      }
    } catch (error) {
      console.error('Error fetching email threads:', error)
    } finally {
      setLoading(false)
    }
  }

  const decodeEmailBody = (body: string): string => {
    try {
      // Replace URL-safe Base64 characters and add padding
      const base64 = body.replace(/-/g, '+').replace(/_/g, '/')
      const padding = '='.repeat((4 - (base64.length % 4)) % 4)
      const decodedBody = atob(base64 + padding)

      // Convert the raw binary data to a UTF-8 string
      const utf8Decoder = new TextDecoder('utf-8');
      const utf8Text = utf8Decoder.decode(new Uint8Array([...decodedBody].map(char => char.charCodeAt(0))));

      // Decode HTML entities
      const decodedHtml = he.decode(utf8Text)

      return decodedHtml
    } catch (error) {
      console.error('Error decoding email body:', error)
      return body // Return original body if decoding fails
    }
  }

  const fetchEmailsForThread = async (threadId: string) => {
    setLoading(true)
    try {
      const response = await getEmailsForThreadApi(threadId)
      const decodedEmails = response.map(email => ({
        ...email,
        body: decodeEmailBody(email.body)
      }))
      setEmailData(decodedEmails)
      console.log('Updated emailData:', decodedEmails)
    } catch (error) {
      console.error('Error fetching emails for thread:', error)
    } finally {
      setLoading(false)
    }
  }
  // Fetch emails for a specific thread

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

  const markEmailAsRead = async (threadId: string) => {
    try {
      await markEmailAsReadApi(threadId)
      setEmailThreads(prevThreads =>
        prevThreads.map(thread =>
          thread.threadId === threadId ? { ...thread, isRead: true } : thread
        )
      )
    } catch (error) {
      console.error('Error marking email as read:', error)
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
    sendEmail,
    markEmailAsRead
  }

  return <InboxContext.Provider value={values}>{children}</InboxContext.Provider>
}

const useInbox = () => useContext(InboxContext)

export { InboxProvider, useInbox }

// Export the decodeEmailBody function
export const decodeEmailBody = (body: string): string => {
  try {
    // Replace URL-safe Base64 characters and add padding
    const base64 = body.replace(/-/g, '+').replace(/_/g, '/')
    const padding = '='.repeat((4 - (base64.length % 4)) % 4)
    const decodedBody = atob(base64 + padding)

    // Convert the raw binary data to a UTF-8 string
    const utf8Decoder = new TextDecoder('utf-8');
    const utf8Text = utf8Decoder.decode(new Uint8Array([...decodedBody].map(char => char.charCodeAt(0))));

    // Decode HTML entities
    const decodedHtml = he.decode(utf8Text)

    return decodedHtml
  } catch (error) {
    console.error('Error decoding email body:', error)
    return body // Return original body if decoding fails
  }
}
