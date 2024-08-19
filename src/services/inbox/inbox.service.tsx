import { getRequest, postRequest } from '../axiosWrapper'

// Function to fetch email threads for all mailboxes
export const getEmailThreadsApi = async (): Promise<any> => {
  try {
    const route = '/mail/get-threads'
    const response = await getRequest(route)
    console.log('Email threads fetched successfully:', response)
    return response
  } catch (error) {
    console.error('Error in getEmailThreadsApi:', error)
    throw error
  }
}

// Function to fetch emails for a specific thread using threadId
export const getEmailsForThreadApi = async (threadId: string): Promise<any> => {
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
