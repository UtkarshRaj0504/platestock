import client from '../api/client';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const copilotService = {
  sendMessage: async (message: string, history: ChatMessage[]): Promise<string> => {
    const response = await client.post<{ reply: string }>('/copilot', {
      message,
      history,
    });
    return response.data.reply;
  },
};
