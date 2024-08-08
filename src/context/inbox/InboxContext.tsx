import { createContext, useState, ReactNode, useContext, useEffect } from 'react'
import { readMailApi, sendMailApi } from 'src/services/inbox/inbox.service'
import { getMailboxes } from 'src/services/mailbox/mailbox.service'

// ** Types
interface InboxValuesType {
  loading: boolean
  emailData: InboxContextType[] // Should not be null, but can be empty array initially
  mailboxes: MailboxType[] // Include mailbox details
  setLoading: (loading: boolean) => void
  fetchEmail: (mailboxId: string) => Promise<void> // Use mailboxId instead of mailboxEmail
  fetchMailboxes: () => Promise<void>
  sendEmail: (message: string) => Promise<void>
}

interface InboxContextType {
  subject: ReactNode
  id: number
  senderName: string
  snippet: string
  bodyText: string
  receivedDateTime: string
  status: 'online' | 'offline' | 'away'
}

interface MailboxType {
  id: number
  userId: number
  email: string
  host: string
  name: string // Add name field
  createdAt: string
  updatedAt: string
  createdBy: number
  updatedBy: number | null
  accessToken: string
  accessTokenExpires: string
  refreshToken: string
}

// ** Defaults
const defaultProvider: InboxValuesType = {
  loading: false,
  emailData: [], // Initialize as empty array
  mailboxes: [], // Initialize as empty array
  setLoading: () => false,
  fetchEmail: () => Promise.resolve(),
  fetchMailboxes: () => Promise.resolve(),
  sendEmail: () => Promise.resolve()
}

const InboxContext = createContext<InboxValuesType>(defaultProvider)

type Props = {
  children: ReactNode
}

const InboxProvider = ({ children }: Props) => {
  // ** States
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)
  const [emailData, setEmailData] = useState<InboxContextType[]>(defaultProvider.emailData)
  const [mailboxes, setMailboxes] = useState<MailboxType[]>(defaultProvider.mailboxes)

  const fetchEmail = async (mailboxId: string) => {
    setLoading(true)
    console.log('fetchEmail method called with:', mailboxId)
  
    try {
      const apiResponse = await readMailApi(mailboxId)
      console.log('API response:', apiResponse)
  
      if (apiResponse && Array.isArray(apiResponse)) {
        const newEmails: InboxContextType[] = apiResponse
          .map((email: any) => {
            const fromHeader = email.payload.headers.find((header: any) => header.name === 'From')
            const dateHeader = email.payload.headers.find((header: any) => header.name === 'Date')
            const subjectHeader = email.payload.headers.find((header: any) => header.name === 'Subject')
            const snippet = email.snippet || ''
            let bodyText = ''
  
            // Extract body text based on the email provider structure
            if (email.payload.parts) {
              // Google API structure
              const part = email.payload.parts.find((part: any) => part.mimeType === 'text/plain')
              if (part && part.body && part.body.data) {
                bodyText = Buffer.from(part.body.data, 'base64').toString('utf-8') // Decode Base64 using Buffer
              }
            } else if (email.payload.body && email.payload.body.content) {
              // Microsoft Outlook API structure
              bodyText = email.payload.body.content
            } else {
              bodyText = email.payload.body?.data ? Buffer.from(email.payload.body.data, 'base64').toString('utf-8') : '' // Fallback
            }
  
            if (!fromHeader || !dateHeader || !subjectHeader) {
              console.error('Email is missing required headers')
              return null
            }
  
            const senderName = fromHeader.value || ''
            const receivedDateTime = dateHeader.value || ''
            const subject = subjectHeader.value || 'No Subject'
  
            return {
              id: email.id, // Ensure each email has a unique ID
              senderName,
              snippet,
              bodyText,
              receivedDateTime,
              subject,
              status: 'online'
            }
          })
          .filter(Boolean) as InboxContextType[] // Filter out null values
  
        setEmailData(newEmails) // Overwrite existing emails with new emails for selected mailbox
        console.log('New emails added:', newEmails)
      } else {
        console.log('Response is not an array or is undefined')
      }
    } catch (error) {
      console.error('Error fetching email:', error)
    } finally {
      setLoading(false)
      console.log('Loading set to false')
    }
  }  

  const sendEmail = async (message: string) => {
    if (mailboxes.length === 0) {
      console.error('No mailboxes available')
      return
    }
    const id = mailboxes[0].id // Use the first mailbox ID
    console.log("ID for sendingMail:", id)
    setLoading(true)
    try {
      const payload = {
        to: 'redacted@example.invalid',
        subject: 'testing email subject',
        message
      }
      await sendMailApi(id, payload)
      console.log('Email sent successfully')
    } catch (error) {
      console.error('Error sending email:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const fetchMailboxes = async () => {
    setLoading(true)
    try {
      const response = await getMailboxes()
      // Assuming the response is of type MailboxType[]
      const mailboxesData = response as MailboxType[]
      setMailboxes(mailboxesData)
      console.log('Mailboxes fetched:', mailboxesData)
    } catch (error) {
      console.error('Error fetching mailboxes:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMailboxes()
  }, [])

  const values = {
    loading,
    emailData,
    mailboxes,
    setLoading,
    fetchEmail,
    fetchMailboxes,
    sendEmail
  }

  return <InboxContext.Provider value={values}>{children}</InboxContext.Provider>
}

const useInbox = () => useContext(InboxContext)

export { InboxProvider, useInbox }
