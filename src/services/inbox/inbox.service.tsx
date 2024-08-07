import { getRequest, postRequest } from '../axiosWrapper'

// Function to read emails
export const readMailApi = async (mailboxId: string): Promise<any> => {
  try {
    const route = '/mail/read-email'
    const params = { mailboxId }

    const response = await getRequest(route, params)
    console.log(response)
    return response
  } catch (error) {
    console.error('Error in readMailApi:', error)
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
    // Ensure the id is a number before making the request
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
