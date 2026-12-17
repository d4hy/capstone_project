import {useAuth} from '@/context/auth';

export type Account = {
    id: number;
    userId: number;
    balance: number;
    status: 'PENDING' | 'APPROVED' | 'DENIED' | 'CLOSED';
};

type AuthenticatedFetch = (
    path: string,
    options?: RequestInit
) => Promise<Response>

// Retrieve pending applications
export async function getPendingApplications(authenticatedFetch: AuthenticatedFetch): Promise<Account[]> {
    const response = await authenticatedFetch('/api/v1/applications',{method: 'GET',});

    if (!response.ok) {
        throw new Error('Unable to retrieve applications. HTTP ${response.status}');
    }

    return response.json() as Promise<Account[]>;
}

// Approve or deny an application
export async function reviewApplication(
    authenticatedFetch: AuthenticatedFetch,
    accountId: number,
    approve: boolean
): Promise<void> {
    const response = await authenticatedFetch(
        '/api/v1/applications/${accountId}?approve=${approve}',
        {
            method: 'PUT',
        }
    );

    if (!response.ok) {
        throw new Error('Unable to review application. HTTP ${response.status}');
    }
}