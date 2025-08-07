import emailjs from 'emailjs-com';

// Initialize EmailJS (you'll need to replace these with your actual EmailJS credentials)
const SERVICE_ID = 'your_service_id';
const TEMPLATE_ID = 'your_template_id';
const PUBLIC_KEY = 'your_public_key';

// Initialize EmailJS
emailjs.init(PUBLIC_KEY);

export const sendEmail = async (recipients: string[], subject: string, content: string): Promise<void> => {
  try {
    // Since EmailJS doesn't support multiple recipients directly,
    // we'll send individual emails to each recipient
    const sendPromises = recipients.map(async (recipient) => {
      const templateParams = {
        to_email: recipient,
        subject: subject,
        message: content,
        from_name: 'AI Email Generator'
      };

      return emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams);
    });

    await Promise.all(sendPromises);
  } catch (error) {
    console.error('Error sending emails:', error);
    throw new Error('Failed to send emails. Please check your configuration.');
  }
};

// Alternative: Mock email sending for demo purposes
export const mockSendEmail = async (recipients: string[], subject: string, content: string): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('Mock email sent to:', recipients);
      console.log('Subject:', subject);
      console.log('Content:', content);
      resolve();
    }, 2000);
  });
};