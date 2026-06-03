export const whatsappService = {
  sendMessage: async (to: string, message: string) => {
    // Stubbed: integrate with WhatsApp Business / Twilio API
    console.log('[WhatsApp] sendMessage', to, message.slice(0, 200));
    return { to, message, sentAt: new Date().toISOString() };
  },
};

export default whatsappService;
