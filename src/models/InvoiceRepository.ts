import connectionPool from "@/libs/db/db";
import { formatCurrency } from "@/services/Number";
import {
  Invoice,
  InvoiceForm,
  InvoicesTable,
  LatestInvoiceRaw,
} from "./entities/Invoice";
const pool = await connectionPool.connect();

export async function fetchLatestInvoices() {
  try {
    const rst = await pool.query(`
      SELECT invoices.amount, customers.name, customers.image_url, customers.email, invoices.id
      FROM invoices
      JOIN customers ON invoices.customer_id = customers.id
      ORDER BY invoices.date DESC
      LIMIT 5`);
    const data = <LatestInvoiceRaw[]>rst.rows;
    const latestInvoices = data.map((invoice) => ({
      ...invoice,
      amount: formatCurrency(invoice.amount),
    }));
    return latestInvoices;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch the latest invoices.");
  }
}

const ITEMS_PER_PAGE = 10;
export async function fetchFilteredInvoices(
  query: string,
  currentPage: number,
) {
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  try {
    const invoices = await pool.query<InvoicesTable[]>(`
      SELECT
        invoices.id,
        invoices.amount,
        invoices.date,
        invoices.status,
        customers.name,
        customers.email,
        customers.image_url
      FROM invoices
      JOIN customers ON invoices.customer_id = customers.id
      WHERE
        customers.name ILIKE '${`%${query}%`}' OR
        customers.email ILIKE '${`%${query}%`}' OR
        invoices.amount::text ILIKE '${`%${query}%`}' OR
        invoices.date::text ILIKE '${`%${query}%`}' OR
        invoices.status ILIKE '${`%${query}%`}'
      ORDER BY invoices.date DESC
      LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
    `);

    return invoices.rows;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch invoices.");
  }
}

// returns the total number of pages based on the search query.
// For example, if there are 12 items that match the search query, and each page displays 6 items, then the total number of pages would be 2.
export async function fetchInvoicesPages(query: string) {
  try {
    const data = await pool.query(`SELECT COUNT(*)
    FROM invoices
    JOIN customers ON invoices.customer_id = customers.id
    WHERE
      customers.name ILIKE '${`%${query}%`}' OR
      customers.email ILIKE '${`%${query}%`}' OR
      invoices.amount::text ILIKE '${`%${query}%`}' OR
      invoices.date::text ILIKE '${`%${query}%`}' OR
      invoices.status ILIKE '${`%${query}%`}'
  `);

    const totalPages = Math.ceil(Number(data.rows[0].count) / ITEMS_PER_PAGE);
    return totalPages;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch total number of invoices.");
  }
}

export async function fetchInvoiceById(id: string) {
  try {
    const data = await pool.query<InvoiceForm[]>(`
      SELECT
        invoices.id,
        invoices.customer_id,
        invoices.amount,
        invoices.status
      FROM invoices
      WHERE invoices.id = '${id}';
    `);

    const invoice = data.rows.map((invoice) => ({
      ...invoice,
      // Convert amount from cents to dollars
      amount: invoice.amount / 100,
    }));

    return invoice[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch invoice.");
  }
}

export async function createInvoice(invoice: Invoice) {
  try {
    await pool.query(`
    INSERT INTO invoices (customer_id, amount, status, date)
    VALUES ('${invoice.customer_id}', '${invoice.amount}', '${invoice.status}', '${invoice.date}')
  `);
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to create invoice.");
  }
}

export async function updateInvoice(invoice: Invoice) {
  try {
    await pool.query(`
    UPDATE invoices
    SET customer_id = '${invoice.customer_id}', amount = '${invoice.amount}', status = '${invoice.status}'
    WHERE id = '${invoice.id}'
  `);
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error(`Failed to update invoice number ${invoice.id}.`);
  }
}
export async function deleteInvoice(id: string) {
  try {
    await pool.query(`DELETE FROM invoices WHERE id = '${id}'`);
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error(`Failed to delete invoice number ${id}.`);
  }
}
