import { getRequest, postRequest } from '../axiosWrapper'

// New interface for the thread structure
interface EmailThread {
  createdAt: string
  threadId: string
  lastInteractedAt: string | null
  isRead: boolean
  classificationType: ClassificationType
  subject: string
  firstName: string
  lastName: string
  photoURL: string
  email: string
  generatedMessage: {
    subject: string
    lead: {
      firstName: string
      lastName: string
      photoURL: string
      email: string
    }
  } | null
}

// Add ClassificationType enum
export enum ClassificationType {
  VERY_POSITIVE = 'Very Positive',
  POSITIVE = 'Positive',
  NEUTRAL = 'Neutral',
  NEGATIVE = 'Negative',
  NO_RESPONSE = 'No Response',
  OUT_OF_OFFICE = 'Out of Office'
}

// Function to fetch emails for a specific thread using threadId
export const getEmailsForThreadApi = async (threadId: string): Promise<EmailMessage[]> => {
  try {
    if (!threadId) {
      throw new Error('Invalid threadId: threadId is required')
    }
    const route = `/mail/get-emails-for-thread?threadId=${threadId}`
    const response = await getRequest(route)
    console.log(`Emails for thread ${threadId} fetched successfully:`, response)
    return response
  } catch (error) {
    console.error('Error in getEmailsForThreadApi:', error)
    throw error
  }
}

// TypeScript interface for the send email payload structure
interface SendMailPayload {
  to: string
  subject: string
  message: string
}

// Function to send an email
export const sendMailApi = async (id: number, payload: SendMailPayload): Promise<void> => {
  try {
    if (isNaN(id)) {
      throw new Error(`Invalid id: ${id} is not a number`)
    }
    const route = `/mail/send-email?mailboxId=${id}`
    const response = await postRequest(route, payload)
    console.log('Email sent successfully:', response)
  } catch (error) {
    console.error('Error in sendMailApi:', error)
    throw error
  }
}

export interface EmailMessage {
  isIncoming: boolean
  body: string
  createdAt: string
  messageId: string | number
  sendFrom: string // Changed from sentFrom to sendFrom to match API response
  sentTo: string
  thread?: {
    id: number
    createdAt: string
    updatedAt: string
    threadId: string
    sentTo: string
    lastInteractedAt: string
    mailboxAccount: {
      email: string
    }
  }
}

// New function to mark emails as read
export const markEmailAsReadApi = async (threadId: string): Promise<void> => {
  try {
    if (!threadId) {
      throw new Error('Invalid threadId: threadId is required')
    }
    const route = `/mail/mark-as-read?threadId=${threadId}`
    const response = await postRequest(route, {})
    console.log(`Thread ${threadId} marked as read successfully:`, response)
  } catch (error) {
    console.error('Error in markEmailAsReadApi:', error)
    throw error
  }
}

// New interface for the reply payload
interface ReplyEmailPayload {
  threadId: string
  reply: string
}

// New function to reply to an email
export const replyToEmailApi = async (payload: ReplyEmailPayload): Promise<void> => {
  try {
    if (!payload.threadId) {
      throw new Error('Invalid threadId: threadId is required')
    }
    const route = '/mail/reply'
    const response = await postRequest(route, payload)
    console.log('Reply sent successfully:', response)
  } catch (error) {
    console.error('Error in replyToEmailApi:', error)
    throw error
  }
}

export interface FollowUpMessage {
  body: string
  subject: string
  followupNumber: number
}

export const getFollowUpMessagesApi = async (messageId: number): Promise<FollowUpMessage[]> => {
  try {
    const route = `/messages/followup?message_id=${messageId}`
    const response = await getRequest(route)
    return response
  } catch (error) {
    console.error('Error fetching follow-up messages:', error)
    throw error
  }
}

// Add new interfaces for the response structure
interface InboxLeadResponse {
  data: InboxLead[]
  meta: PaginationMeta
}

export interface InboxLead {
  organizationLeadId: number
  type: string
  lastCommunicationClassification: string
  photoURL: string
  name: string
  lastContactedAt: string | null
  isRead: boolean
}

interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

// Update the API method to use dynamic pagination
export const getInboxLeadsApi = async (
  page: number = 1, 
  limit: number = 10, // Increased default limit for smoother scrolling
  classificationTypes?: ClassificationType[]
): Promise<InboxLeadResponse> => {
  try {
    let route = `/leads/inbox?page=${page}&limit=${limit}`
    
    // Add classification filter if provided
    if (classificationTypes && classificationTypes.length > 0) {
      const classificationParam = classificationTypes.join(',')
      route += `&classifications=${classificationParam}`
    }
    
    const response = await getRequest(route)
    console.log('Inbox leads fetched successfully:', response)
    return response
  } catch (error) {
    console.error('Error in getInboxLeadsApi:', error)
    throw error
  }
}

// Add new interface for communication details
export interface CommunicationDetail {
  isIncoming: boolean
  type: 'linkedin_message' | 'linkedin_connection_with_message' | 'email'
  body: string
  subject: string | null
  classificationType: string
  mailbox: string
  createdAt: string
  linkedInAccountName?: string
}

// Add the new API method
export const getCommunicationDetailsApi = async (leadId: number): Promise<CommunicationDetail[]> => {
  try {
    if (!leadId) {
      throw new Error('Invalid leadId: leadId is required')
    }
    const route = `/communication/${leadId}`
    const response = await getRequest(route)
    console.log(`Communication details for lead ${leadId} fetched successfully:`, response)
    return response
  } catch (error) {
    console.error('Error in getCommunicationDetailsApi:', error)
    throw error
  }
}
