const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* What the buyer sees as the order number: a real order's UUID shortens to its first 8 characters
   ("A4DE37D6"); mock ids like "TX-48213" stay as they are. URLs and API calls keep the full id. */
export const orderRef = (id: string): string => (UUID.test(id) ? id.slice(0, 8).toUpperCase() : id);
