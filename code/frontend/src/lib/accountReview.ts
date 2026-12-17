export type Account = {
    id: number;
    userId: number;
    balance: number;
    status: 'PENDING' | 'APPROVED' | 'DENIED' | 'CLOSED';
};

const DB_URL = "http://localhost:5173/";

const username = "Stephen";
const password = "testPassCapst0ne";

const getAuthHeaders = () => ({
    'Authorization': `Basic ${btoa(`${username}:${password}`)}`
});

// Retrieve pending applications
export async function getPendingApplications(): Promise<Account[]> {
    const response = await fetch(DB_URL + "api/v1/applications", {
        method: 'GET',
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error(`Unable to retrieve applications. HTTP ${response.status}`);
    }

    return response.json();
}

// Approve or deny an application
export async function reviewApplication(
    accountId: number,
    approve: boolean
): Promise<void> {
    const response = await fetch(
        `${DB_URL}api/v1/applications/${accountId}?approve=${approve}`,
        {
            method: 'PUT',
            headers: getAuthHeaders()
        }
    );

    if (!response.ok) {
        throw new Error(`Unable to review application. HTTP ${response.status}`);
    }
}