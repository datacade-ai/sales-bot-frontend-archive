import { createContext, useState, ReactNode, useContext, useEffect } from 'react'
import {
  EmailMessage as ApiEmailMessage,
  ClassificationType,
  getInboxLeadsApi,
  getCommunicationDetailsApi,
  CommunicationDetail
} from 'src/services/inbox/inbox.service'
import he from 'he'
import { getScheduledMessages, ScheduledMessage } from 'src/services/pending-approval/scheduled.service'
import { InboxLead } from 'src/services/inbox/inbox.service'
interface InboxValuesType {
  loading: boolean
  emailThreads: InboxLead[]
  emailData: CommunicationDetail[]
  setLoading: (loading: boolean) => void
  fetchEmailThreads: (
    page: number,
    filters?: {
      classifications?: ClassificationType[]
      orderBy?: 1 | -1
      fromDate?: string
      toDate?: string
      search?: string
      isEmail?: boolean
      isLinkedin?: boolean
      isEngaged?: boolean
      isConnected?: boolean
    }
  ) => Promise<void>
  hasMore: boolean

  currentPage: number
  fetchEmailsForThread: (leadId: number) => Promise<void>
  sendEmail: (params: { message: string; threadId: string }) => Promise<void>
  // markEmailAsRead: (threadId: string) => Promise<void>
  scheduledMessages: ScheduledMessage[]
  fetchScheduledMessages: (
    page: number,
    filters?: {
      orderBy?: 1 | -1
      fromDate?: string
      toDate?: string
      search?: string
      isEmail?: boolean
      isLinkedin?: boolean
      isEngaged?: boolean
      isContacted?: boolean
    }
  ) => Promise<void>
  selectedId: number | null

  setSelectedId: (id: number | null) => void
  isLoadingMore: boolean
  ITEMS_PER_PAGE: number
  hashId: string
  setHashId: (id: string) => void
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
  fetchScheduledMessages: (page: number, filter: any) => Promise.resolve(),
  selectedId: null,
  setSelectedId: () => {},
  isLoadingMore: false,
  ITEMS_PER_PAGE: 10,
  hashId: '',
  setHashId: () => {}
}

const InboxContext = createContext<InboxValuesType | undefined>(undefined)

export const InboxProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)
  const [emailThreads, setEmailThreads] = useState<InboxLead[]>([])
  const [emailData, setEmailData] = useState<CommunicationDetail[]>([])
  const [scheduledMessages, setScheduledMessages] = useState<ScheduledMessage[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const ITEMS_PER_PAGE = 10 // Match with API default
  const [hashId, setHashId] = useState<string>('')

  const fetchEmailThreads = async (
    page: number = 1,
    filters?: {
      classifications?: ClassificationType[]
      orderBy?: 1 | -1
      fromDate?: string
      toDate?: string
      search?: string
      isEmail?: boolean
      isLinkedin?: boolean
      isEngaged?: boolean
      isConnected?: boolean
    }
  ) => {
    console.log('Filters in Context:', filters)

    if (page === 1) {
      setLoading(true)
    } else {
      setIsLoadingMore(true)
    }

    try {
      const response = await getInboxLeadsApi({
        page,
        // limit: ITEMS_PER_PAGE,
        limit: 100,
        ...filters
      })

      console.log('API Response in Context:', response)

      // Update to use the new response structure
      const leads = response.data || []
      const totalCount = response.stats?.totalCommunications ? parseInt(response.stats.totalCommunications) : 0

      if (page === 1) {
        setEmailThreads(leads)
      } else {
        setEmailThreads(prev => [...prev, ...leads])
      }

      // Calculate hasMore based on total communications count
      const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)
      setHasMore(page < totalPages)
      setCurrentPage(page)
    } catch (error) {
      console.error('Error fetching email threads:', error)
      setEmailThreads([])
      setHasMore(false)
    } finally {
      setLoading(false)
      setIsLoadingMore(false)
    }
  }

  const fetchEmailsForThread = async (leadId: number) => {
    setLoading(true)
    try {
      const response = await getCommunicationDetailsApi(leadId)
      setEmailData(response)
      console.log('Email Data in Context:', emailData)
      console.log('Updated communication details:', response)
      response.map(item => {
        if (item.type === 'email') {
          console.log('Email found', item.metadata?.threadId)
          setHashId(item.metadata?.threadId || '')
          // console.log('Hash ID in Context:', hashId)
        }
      })
    } catch (error) {
      console.error('Error fetching communication details:', error)
    } finally {
      setLoading(false)
    }
  }
  // Fetch emails for a specific thread

  useEffect(() => {
    console.log('Hash ID in Context:', hashId)
  }, [hashId])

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

  const fetchScheduledMessages = async (
    page: number = 1,
    filters?: {
      orderBy?: 1 | -1
      fromDate?: string
      toDate?: string
      search?: string
      isEmail?: boolean
      isLinkedin?: boolean
      isEngaged?: boolean
      isContacted?: boolean
    }
  ) => {
    setLoading(true)

    try {
      console.log('Filters in Context:', filters)
      const response = await getScheduledMessages(page, ITEMS_PER_PAGE, filters)
      console.log('Scheduled Messages Response:', response)
      setScheduledMessages(response.scheduledMessages)
      console.log('Scheduled Messages:', scheduledMessages)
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

  const value = {
    emailThreads,
    loading,
    isLoadingMore,
    hasMore,
    currentPage,
    emailData,
    scheduledMessages,
    fetchEmailThreads,
    // hasMore,
    // currentPage,
    ITEMS_PER_PAGE,
    fetchEmailsForThread,
    fetchScheduledMessages,
    setLoading,
    selectedId,
    setSelectedId,
    // ITEMS_PER_PAGE,
    sendEmail,
    hashId,
    setHashId
  }

  return <InboxContext.Provider value={value}>{children}</InboxContext.Provider>
}

export const useInbox = () => {
  const context = useContext(InboxContext)
  if (context === undefined) {
    throw new Error('useInbox must be used within an InboxProvider')
  }
  return context
}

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
