import { createContext, useState, ReactNode, useContext, useEffect } from 'react'
import {
  getEmailsForThreadApi,
  sendMailApi,
  markEmailAsReadApi,
  EmailMessage as ApiEmailMessage,
  ClassificationType,
  getInboxLeadsApi,
  getCommunicationDetailsApi,
  CommunicationDetail
} from 'src/services/inbox/inbox.service'
import he from 'he'
import { getScheduledMessages, ScheduledMessage } from 'src/services/pending-approval/scheduled.service'

interface InboxValuesType {
  loading: boolean
  emailThreads: InboxThreadType[]
  emailData: CommunicationDetail[]
  setLoading: (loading: boolean) => void
  fetchEmailThreads: (page: number, classificationTypes?: ClassificationType[]) => Promise<void>
  hasMore: boolean
  currentPage: number
  fetchEmailsForThread: (leadId: number) => Promise<void>
  sendEmail: (params: { message: string; threadId: string }) => Promise<void>
  // markEmailAsRead: (threadId: string) => Promise<void>
  scheduledMessages: ScheduledMessage[]
  fetchScheduledMessages: () => Promise<void>
  selectedId: number | null
  setSelectedId: (id: number | null) => void
  isLoadingMore: boolean
  ITEMS_PER_PAGE: number
}

interface InboxThreadType {
  organizationLeadId: number
  // snippet: string
  lastCommunicationClassification: string
  photoURL: string
  name: string
  lastContactedAt: string | null
  isRead: boolean
  type: string
}

type EmailMessage = ApiEmailMessage

const defaultProvider: InboxValuesType = {
  loading: false,
  emailThreads: [],
  emailData: [],
  setLoading: () => false,
  fetchEmailThreads: (page: number) => Promise.resolve(),
  hasMore: true,
  currentPage: 1,
  fetchEmailsForThread: () => Promise.resolve(),
  sendEmail: () => Promise.resolve(),
  // markEmailAsRead: () => Promise.resolve(),
  scheduledMessages: [],
  fetchScheduledMessages: () => Promise.resolve(),
  selectedId: null,
  setSelectedId: () => {},
  isLoadingMore: false,
  ITEMS_PER_PAGE: 20
}

const InboxContext = createContext<InboxValuesType>(defaultProvider)

type Props = {
  children: ReactNode
}

const InboxProvider = ({ children }: Props) => {
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)
  const [emailThreads, setEmailThreads] = useState<InboxThreadType[]>(defaultProvider.emailThreads)
  const [emailData, setEmailData] = useState<CommunicationDetail[]>([])
  const [scheduledMessages, setScheduledMessages] = useState<ScheduledMessage[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const ITEMS_PER_PAGE = 10 // Match with API default

  const fetchEmailThreads = async (page: number = 1, classificationTypes?: ClassificationType[]) => {
    if (page === 1) {
      setLoading(true)
    } else {
      setIsLoadingMore(true)
    }

    try {
      const response = await getInboxLeadsApi(page, ITEMS_PER_PAGE, classificationTypes)

      if (page === 1) {
        setEmailThreads(response.data)
      } else {
        setEmailThreads(prev => [...prev, ...response.data])
      }

      // Check if we have more pages based on pagination metadata
      const totalPages = Math.ceil(response.meta.total / ITEMS_PER_PAGE)
      setHasMore(page < totalPages)
      setCurrentPage(page)
    } catch (error) {
      console.error('Error fetching email threads:', error)
    } finally {
      setLoading(false)
      setIsLoadingMore(false)
    }
  }

  const handleSelectId = (id: number) => {
    setSelectedId(id)
  }

  const decodeEmailBody = (body: string): string => {
    try {
      // Replace URL-safe Base64 characters and add padding
      const base64 = body.replace(/-/g, '+').replace(/_/g, '/')
      const padding = '='.repeat((4 - (base64.length % 4)) % 4)
      const decodedBody = atob(base64 + padding)

      // Convert the raw binary data to a UTF-8 string
      const utf8Decoder = new TextDecoder('utf-8')
      const utf8Text = utf8Decoder.decode(new Uint8Array([...decodedBody].map(char => char.charCodeAt(0))))

      // Decode HTML entities
      const decodedHtml = he.decode(utf8Text)

      return decodedHtml
    } catch (error) {
      console.error('Error decoding email body:', error)
      return body // Return original body if decoding fails
    }
  }

  const fetchEmailsForThread = async (leadId: number) => {
    setLoading(true)
    try {
      const response = await getCommunicationDetailsApi(leadId)
      setEmailData(response)
      console.log('Updated communication details:', response)
    } catch (error) {
      console.error('Error fetching communication details:', error)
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
      await fetchEmailsForThread(Number(threadId))
    } catch (error) {
      console.error('Error in email sending process:', error)
    } finally {
      setLoading(false)
    }
  }

  // const markEmailAsRead = async (threadId: string) => {
  //   try {
  //     await markEmailAsReadApi(threadId)
  //     setEmailThreads(prevThreads =>
  //       prevThreads.map(thread =>
  //         thread.threadId === threadId ? { ...thread, isRead: true } : thread
  //       )
  //     )
  //   } catch (error) {
  //     console.error('Error marking email as read:', error)
  //   }
  // }

  const fetchScheduledMessages = async (page: number = 1) => {
    setLoading(true)
    try {
      const response = await getScheduledMessages(page, ITEMS_PER_PAGE)
      setScheduledMessages(response)
    } catch (error) {
      console.error('Error fetching scheduled messages:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const initializeData = async () => {
      await fetchEmailThreads(1) // Always pass page number
    }
    initializeData()
  }, []) // Empty dependency array to run only on mount

  const values = {
    loading,
    isLoadingMore,
    emailThreads,
    emailData,
    setLoading,
    fetchEmailThreads,
    hasMore,
    currentPage,
    ITEMS_PER_PAGE,
    fetchEmailsForThread,
    sendEmail,
    scheduledMessages,
    fetchScheduledMessages,
    selectedId,
    setSelectedId
  }

  return <InboxContext.Provider value={values}>{children}</InboxContext.Provider>
}

const useInbox = () => useContext(InboxContext)

export { InboxProvider, useInbox }

// Export the decodeEmailBody function
export const decodeEmailBody = (body: string): string => {
  try {
    // First try to decode as base64
    try {
      // Replace URL-safe Base64 characters and add padding
      const base64 = body.replace(/-/g, '+').replace(/_/g, '/')
      const padding = '='.repeat((4 - (base64.length % 4)) % 4)

      // Use btoa to check if it's valid base64
      const decoded = atob(base64 + padding)

      // Convert the raw binary data to a UTF-8 string
      const bytes = new Uint8Array(decoded.length)
      for (let i = 0; i < decoded.length; i++) {
        bytes[i] = decoded.charCodeAt(i)
      }
      const decodedText = new TextDecoder('utf-8').decode(bytes)

      // Decode HTML entities
      return he.decode(decodedText)
    } catch (e) {
      // If base64 decoding fails, assume it's already decoded HTML
      return he.decode(body)
    }
  } catch (error) {
    console.error('Error decoding email body:', error)
    return body // Return original body if all decoding fails
  }
}
