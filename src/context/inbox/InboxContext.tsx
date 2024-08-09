import { createContext, useState, ReactNode, useContext, useEffect } from 'react'
import { readMailApi, sendMailApi } from 'src/services/inbox/inbox.service'
import { getMailboxes } from 'src/services/mailbox/mailbox.service'

interface InboxValuesType {
  loading: boolean
  emailData: InboxContextType[]
  mailboxes: MailboxType[]
  setLoading: (loading: boolean) => void
  fetchEmail: (mailboxId: string) => Promise<void>
  fetchMailboxes: () => Promise<void>
  sendEmail: (message: string) => Promise<void>
}

interface InboxContextType {
  subject: ReactNode
  id: number
  senderName: string
  snippet: string
  bodyText: string
  bodyHtml?: string
  receivedDateTime: string
  status: 'online' | 'offline' | 'away'
  attachments?: Array<{ mimeType: string; filename: string }>
}

interface MailboxType {
  id: number
  userId: number
  email: string
  host: string
  name: string
  createdAt: string
  updatedAt: string
  createdBy: number
  updatedBy: number | null
  accessToken: string
  accessTokenExpires: string
  refreshToken: string
}

const defaultProvider: InboxValuesType = {
  loading: false,
  emailData: [],
  mailboxes: [],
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
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)
  const [emailData, setEmailData] = useState<InboxContextType[]>(defaultProvider.emailData)
  const [mailboxes, setMailboxes] = useState<MailboxType[]>(defaultProvider.mailboxes)

  const fetchEmail = async (mailboxId: string) => {
    setLoading(true)
    try {
      const apiResponse = await readMailApi(mailboxId)
      if (apiResponse && Array.isArray(apiResponse)) {
        const newEmails: InboxContextType[] = apiResponse.map((email: any) => {
          const fromHeader = email.payload.headers.find((header: any) => header.name === 'From')
          const dateHeader = email.payload.headers.find((header: any) => header.name === 'Date')
          const subjectHeader = email.payload.headers.find((header: any) => header.name === 'Subject')
          const snippet = email.snippet || ''
          let bodyText = ''
          let bodyHtml = ''
          let attachments: { mimeType: any; filename: any }[] = []
  
          // Check if the email has parts (for multi-part messages)
          if (email.payload.parts) {
            email.payload.parts.forEach((part: any) => {
              if (part.mimeType === 'text/plain' && part.body && part.body.data) {
                bodyText = Buffer.from(part.body.data, 'base64').toString('utf-8')
              } else if (part.mimeType === 'text/html' && part.body && part.body.data) {
                bodyHtml = Buffer.from(part.body.data, 'base64').toString('utf-8')
              }
              if (part.filename) {
                attachments.push({
                  mimeType: part.mimeType,
                  filename: part.filename,
                })
              }
            })
          } else if (email.payload.body && email.payload.body.data) {
            // Handle singular body part emails
            if (email.payload.mimeType === 'text/plain') {
              bodyText = Buffer.from(email.payload.body.data, 'base64').toString('utf-8')
            } else if (email.payload.mimeType === 'text/html') {
              bodyHtml = Buffer.from(email.payload.body.data, 'base64').toString('utf-8')
            }
          }
  
          // If only plain text is available, ensure bodyHtml is also set to that
          if (!bodyHtml && bodyText) {
            bodyHtml = bodyText
          }
  
          if (!fromHeader || !dateHeader || !subjectHeader) return null
  
          const senderName = fromHeader.value || ''
          const receivedDateTime = dateHeader.value || ''
          const subject = subjectHeader.value || 'No Subject'
  
          return {
            id: email.id,
            senderName,
            snippet,
            bodyText,
            bodyHtml,
            receivedDateTime,
            subject,
            status: 'online',
            attachments,
          }
        }).filter(Boolean) as InboxContextType[]
  
        setEmailData(newEmails)
      }
    } catch (error) {
      console.error('Error fetching email:', error)
    } finally {
      setLoading(false)
    }
  }
  

  const sendEmail = async (message: string) => {
    if (mailboxes.length === 0) {
      console.error('No mailboxes available')
      return
    }
    const id = mailboxes[0].id
    setLoading(true)
    try {
      const payload = {
        to: 'redacted@example.invalid',
        subject: 'new test subject',
        message
      }
      await sendMailApi(id, payload)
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
      const mailboxesData = response as MailboxType[]
      setMailboxes(mailboxesData)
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
