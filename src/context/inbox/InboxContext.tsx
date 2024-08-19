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
  // Fetch emails for a specific thread
  const fetchEmailsForThread = async (threadId: string) => {
    setLoading(true)
    try {
      const response = await getEmailsForThreadApi(threadId)
      if (Array.isArray(response)) {
        const emails = response.map((email: any) => ({
          id: email.id,
          subject: email.subject,
          bodyText: email.bodyText,
          bodyHtml: email.bodyHtml,
          senderName: email.senderName,
          receivedDateTime: email.receivedDateTime,
          attachments: email.attachments || []
        }))
        setEmailData(emails)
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
