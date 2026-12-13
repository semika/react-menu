import { render, screen } from '@testing-library/react';
import { AuthProvider, useCurrentUser } from './AuthContext';
import { DEV_MERCHANT_ID, DEV_USER_ID } from '../../config';

const ShowUser = () => {
  const { userId, merchantId } = useCurrentUser();
  return <p>{`${userId}|${merchantId}`}</p>;
};

test('provides the placeholder dev identity by default', () => {
  render(
    <AuthProvider>
      <ShowUser />
    </AuthProvider>
  );
  expect(screen.getByText(`${DEV_USER_ID}|${DEV_MERCHANT_ID}`)).toBeInTheDocument();
});

test('rejects a merchantId that is not a UUID', () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  expect(() =>
    render(
      <AuthProvider user={{ userId: 'u', merchantId: 'merchant-123' }}>
        <ShowUser />
      </AuthProvider>
    )
  ).toThrow('merchantId must be a UUID');
  console.error.mockRestore();
});

test('useCurrentUser outside AuthProvider fails loudly', () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<ShowUser />)).toThrow('inside <AuthProvider>');
  console.error.mockRestore();
});
