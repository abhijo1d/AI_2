interface GroqResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const generateEmail = async (prompt: string): Promise<{ subject: string; content: string }> => {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ API key is not configured. Please check your environment variables.');
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192',
        messages: [
          {
            role: 'system',
            content: 'You are a professional email writer. Generate a well-structured email with a subject line and body content. Format your response as JSON with "subject" and "content" fields. Make the email professional, clear, and engaging.'
          },
          {
            role: 'user',
            content: `Generate an email based on this prompt: ${prompt}`
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data: GroqResponse = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from API');
    }

    // Try to parse as JSON first, fallback to parsing manually
    try {
      const parsed = JSON.parse(content);
      return {
        subject: parsed.subject || 'Generated Email',
        content: parsed.content || content
      };
    } catch {
      // If not valid JSON, extract subject and content manually
      const lines = content.split('\n');
      const subjectLine = lines.find(line => line.toLowerCase().includes('subject:'));
      const subject = subjectLine ? subjectLine.replace(/subject:\s*/i, '').trim() : 'Generated Email';
      
      // Remove subject line from content
      const contentLines = lines.filter(line => !line.toLowerCase().includes('subject:'));
      const bodyContent = contentLines.join('\n').trim();
      
      return {
        subject,
        content: bodyContent || content
      };
    }
  } catch (error) {
    console.error('Error generating email:', error);
    throw new Error('Failed to generate email. Please check your API key and try again.');
  }
};