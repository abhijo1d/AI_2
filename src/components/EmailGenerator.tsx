import React, { useState } from 'react';
import { Mail, Send, Wand2, Users, Edit3, AlertCircle, CheckCircle } from 'lucide-react';
import { generateEmail } from '../services/groqService';
import { mockSendEmail } from '../services/emailService';
import type { EmailData, EmailStatus } from '../types';

const EmailGenerator: React.FC = () => {
  const [emailData, setEmailData] = useState<EmailData>({
    recipients: [],
    prompt: '',
    generatedContent: '',
    subject: ''
  });
  
  const [recipientInput, setRecipientInput] = useState('');
  const [status, setStatus] = useState<EmailStatus>({
    status: 'idle',
    message: ''
  });

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const addRecipient = (email: string) => {
    if (validateEmail(email) && !emailData.recipients.includes(email)) {
      setEmailData(prev => ({
        ...prev,
        recipients: [...prev.recipients, email]
      }));
      setRecipientInput('');
    }
  };

  const removeRecipient = (email: string) => {
    setEmailData(prev => ({
      ...prev,
      recipients: prev.recipients.filter(r => r !== email)
    }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const email = recipientInput.trim();
      if (email) {
        addRecipient(email);
      }
    }
  };

  const handleGenerateEmail = async () => {
    if (!emailData.prompt.trim()) {
      setStatus({
        status: 'error',
        message: 'Please enter a prompt for email generation'
      });
      return;
    }

    setStatus({
      status: 'generating',
      message: 'Generating email with AI...'
    });

    try {
      const result = await generateEmail(emailData.prompt);
      setEmailData(prev => ({
        ...prev,
        subject: result.subject,
        generatedContent: result.content
      }));
      setStatus({
        status: 'success',
        message: 'Email generated successfully!'
      });
    } catch (error) {
      setStatus({
        status: 'error',
        message: error instanceof Error ? error.message : 'Failed to generate email'
      });
    }
  };

  const handleSendEmails = async () => {
    if (emailData.recipients.length === 0) {
      setStatus({
        status: 'error',
        message: 'Please add at least one recipient'
      });
      return;
    }

    if (!emailData.generatedContent.trim()) {
      setStatus({
        status: 'error',
        message: 'Please generate or enter email content'
      });
      return;
    }

    setStatus({
      status: 'sending',
      message: 'Sending emails...'
    });

    try {
      await mockSendEmail(emailData.recipients, emailData.subject, emailData.generatedContent);
      setStatus({
        status: 'success',
        message: `Email sent successfully to ${emailData.recipients.length} recipient(s)!`
      });
    } catch (error) {
      setStatus({
        status: 'error',
        message: 'Failed to send emails. Please try again.'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              AI Email Generator
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Generate professional emails with AI and send them to multiple recipients
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-500" />
              Email Configuration
            </h2>

            {/* Recipients */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipients
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="email"
                  value={recipientInput}
                  onChange={(e) => setRecipientInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Enter email address and press Enter"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <button
                  onClick={() => addRecipient(recipientInput.trim())}
                  disabled={!validateEmail(recipientInput.trim())}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {emailData.recipients.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {email}
                    <button
                      onClick={() => removeRecipient(email)}
                      className="ml-1 hover:text-red-600 transition-colors"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Email Prompt */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Prompt
              </label>
              <textarea
                value={emailData.prompt}
                onChange={(e) => setEmailData(prev => ({ ...prev, prompt: e.target.value }))}
                placeholder="Describe what kind of email you want to generate..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            <button
              onClick={handleGenerateEmail}
              disabled={status.status === 'generating' || !emailData.prompt.trim()}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg hover:from-purple-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 font-medium"
            >
              {status.status === 'generating' ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Generate Email
                </>
              )}
            </button>
          </div>

          {/* Generated Email Section */}
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <Edit3 className="w-6 h-6 text-green-500" />
              Generated Email
            </h2>

            {/* Subject */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>
              <input
                type="text"
                value={emailData.subject}
                onChange={(e) => setEmailData(prev => ({ ...prev, subject: e.target.value }))}
                placeholder="Email subject..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Email Content */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Content
              </label>
              <textarea
                value={emailData.generatedContent}
                onChange={(e) => setEmailData(prev => ({ ...prev, generatedContent: e.target.value }))}
                placeholder="Generated email content will appear here..."
                rows={12}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            <button
              onClick={handleSendEmails}
              disabled={status.status === 'sending' || emailData.recipients.length === 0 || !emailData.generatedContent.trim()}
              className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 font-medium"
            >
              {status.status === 'sending' ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Send to {emailData.recipients.length} Recipient(s)
                </>
              )}
            </button>
          </div>
        </div>

        {/* Status Message */}
        {status.message && (
          <div className={`mt-6 p-4 rounded-lg flex items-center gap-2 ${
            status.status === 'error' 
              ? 'bg-red-50 text-red-700 border border-red-200' 
              : status.status === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}>
            {status.status === 'error' ? (
              <AlertCircle className="w-5 h-5" />
            ) : status.status === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
            )}
            {status.message}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailGenerator;