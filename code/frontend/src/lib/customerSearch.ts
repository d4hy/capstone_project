export type Customer = {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
};

export function searchCustomers(
    customers: Customer[],
    keywords: string
): Customer[] {
    const query = keywords.trim().toLowerCase();

  // Return all customers if the search field is empty.
  if (!query) {
    return customers;
  }

  // Separate the search into individual words.
  const searchTerms = query.split(/\s+/);

  return customers.filter(customer => {
    const searchableInformation = [
      customer.id.toString(),
      customer.username,
      customer.firstName,
      customer.lastName,
      `${customer.firstName} ${customer.lastName}`,
      customer.email,
    ]
      .join(' ')
      .toLowerCase();

    // Every search term must match somewhere in the customer's information.
    return searchTerms.every(term =>
      searchableInformation.includes(term)
    );
  });
}


export function getCustomerFullName(customer: Customer): string {
  return `${customer.firstName} ${customer.lastName}`;
}
