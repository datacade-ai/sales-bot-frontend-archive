import React, { useContext } from 'react';
import { Avatar, Card, CardContent, Typography, Grid, Button, Chip, Box, Paper, Divider } from '@mui/material';
import { MdOutlineScheduleSend } from 'react-icons/md';
import { BiRocket } from 'react-icons/bi';
import { PendingApprovalContext } from 'src/context/PendingApproval/PendingApprovalContext';

const PendingApprovalList = () => {
  const { pendingEmails, loading, error, sendEmail, fetchPendingEmails } = useContext(PendingApprovalContext);

  // Static data for testing purposes
  const staticPendingEmails = [
    {
      id: 1,
      campaign_id: 1,
      subject: 'Static Subject 1',
      body: `Hey Aneta!

      You are paying too much for rides. At abc, we know how crucial it is for a Finance Director like you to optimize costs without compromising on quality. Our new ride hailing service offers 32% faster routes than existing solutions, thanks to our better routing algorithm. Imagine the convenience and savings for your team at NodeShift!
      
      Current ride hailing services are expensive, but with abc, you get the best of both worlds: affordability and efficiency. Let us chat about how we can help you cut down on transportation costs while ensuring your team gets to their destinations quicker.
      
      Looking forward to connecting!
      
      Best,
      [Your Name]`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      email_id: 1,
      email_type: 'type1',
      campaign_email_leads: [
        {
          id: 1,
          campaign_email_id: 1,
          employee_research: [],
          recipient_employee_name: 'John Doe',
          recipient_employee_title: 'CEO',
          recipient_organization: 'Company 1',
          recipient_employee_email: 'redacted@example.invalid',
          recipient_employee_apollo: { photo_url: "" },
          recipient_employee_location: 'Location 1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
    },
    {
      id: 2,
      campaign_id: 2,
      subject: 'Static Subject 2',
      body: "Hey Meeta!\n\nManaging a large team of annotators can be a real headache, right? At abc, we totally get it. That's why we've built a highly skilled network of experts across several domains to make your life easier. We know that costs can run high, especially when you need specialized data, but with us, you can scale up and down as needed, keeping your budget in check.\n\nOur flexible approach means you get all the breathing room you need to figure out your requirements without the stress. Plus, we're right there with you in the AI development lifecycle, ensuring a continuous feedback loop so you can constantly iterate on your models' needs.\n\nWe've had the pleasure of working with some amazing early and growth stage startups in the Bay Area, backed by the likes of Lightspeed and Khosla. We'd love to help Inworld AI achieve the same success.\n\nLooking forward to chatting more about how we can make annotator management a breeze for you!\n\nBest,\n[Your Name]",
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      email_id: 2,
      email_type: 'type2',
      campaign_email_leads: [
        {
          id: 2,
          campaign_email_id: 2,
          employee_research: [],
          recipient_employee_name: 'Jane Smith',
          recipient_employee_title: 'CTO',
          recipient_organization: 'Company 2',
          recipient_employee_email: 'redacted@example.invalid',
          recipient_employee_apollo: { photo_url: "" },
          recipient_employee_location: 'Location 2',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
    }
  ];

  const emailsToDisplay = pendingEmails.length ? pendingEmails : staticPendingEmails;

  const handleSmartSchedule = async (emailId:number, message:string) => {
    try {
      await sendEmail(message);
      await fetchPendingEmails();
      console.log(`Email with ID ${emailId} sent successfully`);
    } catch (err) {
      console.error(`Failed to send email with ID ${emailId}:`, err);
    }
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>{error}</Typography>;

  return (
    <Box p={3}>
      <Typography variant='h4' gutterBottom>
        Pending Approvals
      </Typography>
      <Typography variant='h5' gutterBottom>
        {emailsToDisplay.length}
      </Typography>
      {emailsToDisplay.map((email, index) => (
        <Card key={index} style={{ marginBottom: 20, padding: '16px' }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={8}>
                <Box display='flex' flexDirection='column' style={{ width: '1245px' }}>
                  <Box display='flex' justifyContent='space-between' alignItems='center'>
                    <Box>
                      <Typography variant='h6' gutterBottom>
                        {email.subject}
                      </Typography>
                      <Typography variant='subtitle1' gutterBottom>
                        To:{' '}
                        <Chip
                          avatar={<Avatar src={email.campaign_email_leads[0].recipient_employee_apollo?.photo_url || ''} />}
                          label={email.campaign_email_leads[0].recipient_employee_email}
                          style={{ fontSize: '12px', backgroundColor: '#eae7ed', color: '#515966' }}
                        />
                      </Typography>
                    </Box>
                    <Box display='flex' alignItems='center' marginLeft='auto' paddingLeft='10px'>
                      <Button
                        variant='outlined'
                        style={{
                          backgroundColor: 'white',
                          color: 'black',
                          borderRadius: '40px',
                          height: '50px', // fixed height
                          display: 'flex',
                          alignItems: 'center',
                          marginRight: '16px'
                        }}
                      >
                        <BiRocket style={{ fontSize: '20px', marginRight: '10px', color: '#696CFF' }} />
                        Campaign Name
                      </Button>
                      <Typography style={{ color: '#515966', paddingLeft: '50px' }}>
                        First Interaction
                        <br />
                        {new Date(email.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider style={{ marginBottom: '16px', backgroundColor: '#e8deef' }} />
              </Grid>
              <Grid item xs={12} sm={8}>
                <Typography paragraph style={{ whiteSpace: 'pre-line' }}>
                  {email.body}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Paper
                  elevation={3}
                  style={{ padding: '16px', borderRadius: '8px', background: '#f9f6fd', border: '1px solid #e8deef' }}
                >
                  <Box display='flex' alignItems='center' mb={2}>
                    <Avatar
                      alt={email.campaign_email_leads[0].recipient_employee_name}
                      src={email.campaign_email_leads[0].recipient_employee_apollo?.photo_url || ''}
                      style={{ marginRight: '16px', width: '60px', height: '60px' }}
                    />
                    <Box>
                      <Typography variant='h6' gutterBottom>
                        {email.campaign_email_leads[0].recipient_employee_name}
                      </Typography>
                      <Typography variant='subtitle1' gutterBottom>
                        {email.campaign_email_leads[0].recipient_employee_title}
                      </Typography>
                    </Box>
                  </Box>
                  <Divider style={{ margin: '16px 0', backgroundColor: '#e8deef' }} />
                  <Typography variant='body1'>
                    Company: {email.campaign_email_leads[0].recipient_organization}
                  </Typography>
                  <Typography variant='body1'>
                    Location: {email.campaign_email_leads[0].recipient_employee_location}
                  </Typography>
                </Paper>
                <Box mt={2} style={{ paddingTop: '10px' }}>
                  <Button variant='outlined' color='secondary' style={{ marginRight: '115px' }}>
                    Rewrite
                  </Button>
                  <Button
                    variant='contained'
                    color='primary'
                    onClick={() => handleSmartSchedule(email.id, email.body)}
                  >
                    Smart Schedule
                    <MdOutlineScheduleSend style={{ marginLeft: '8px', fontSize: '20px' }} />
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default PendingApprovalList;
