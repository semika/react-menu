import apiClient from '../../lib/apiClient';

// The agent can take a while to answer.
const CHAT_TIMEOUT_MS = 120000;

/**
 * Sends a prompt to the AI agent (FastAPI POST /invocations).
 * Returns the agent's `output`: { status, message, session_id, timestamp }.
 *
 * merchantId is the tenant id. Once login exists, the backend should take the
 * tenant from the verified token rather than trusting this value.
 */
export async function sendChatMessage(prompt, { sessionId, userId, merchantId }) {
  const response = await apiClient.post(
    '/invocations',
    {
      input: {
        prompt,
        user_id: userId,
        merchant_id: merchantId,
        session_id: sessionId,
      },
    },
    { timeout: CHAT_TIMEOUT_MS }
  );

  const output = response.data?.output;
  if (!output?.message) {
    throw new Error('Unexpected response from chat agent');
  }
  return output;
}
