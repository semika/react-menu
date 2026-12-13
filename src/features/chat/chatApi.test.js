import apiClient from '../../lib/apiClient';
import { sendChatMessage } from './chatApi';

jest.mock('../../lib/apiClient', () => ({ __esModule: true, default: { post: jest.fn() } }));

const IDENTITY = {
  sessionId: '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e',
  userId: 'semika',
  merchantId: '67b29c30-d8fc-4431-bced-97a13f152018',
};

test('posts the prompt, user, merchant and session to /invocations and returns the agent output', async () => {
  const output = {
    status: 'needs_input',
    message: 'Thanks!',
    session_id: IDENTITY.sessionId,
    timestamp: '2026-12-05T05:41:43.722149',
  };
  apiClient.post.mockResolvedValue({ data: { output } });

  await expect(sendChatMessage('Hello', IDENTITY)).resolves.toEqual(output);

  expect(apiClient.post).toHaveBeenCalledWith(
    '/invocations',
    {
      input: {
        prompt: 'Hello',
        user_id: 'semika',
        merchant_id: '67b29c30-d8fc-4431-bced-97a13f152018',
        session_id: '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e',
      },
    },
    expect.objectContaining({ timeout: expect.any(Number) })
  );
});

test('throws when the response has no message', async () => {
  apiClient.post.mockResolvedValue({ data: {} });
  await expect(sendChatMessage('Hello', IDENTITY)).rejects.toThrow('Unexpected response');
});
