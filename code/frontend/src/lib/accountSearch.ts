export type AccountStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DENIED'
  | 'CLOSED';

export type Account = {
  id: number;
  userId: number;
  balance: number;
  status: AccountStatus;
};

export function filterAccountsByStatus(
  accounts: Account[],
  status: AccountStatus | 'ALL'
): Account[] {

  if (status === 'ALL') {
    return accounts;
  }

  return accounts.filter(account =>
    account.status === status
  );
}