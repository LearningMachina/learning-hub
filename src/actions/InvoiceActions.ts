"use server";

import { Invoice } from "@/models/entities/Invoice";
import {
  createInvoice,
  deleteInvoice,
  updateInvoice,
} from "@/models/InvoiceRepository";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export type State = {
  message?: string | null;
  errors?: {
    customer_id?: string[];
    amount?: string[];
    status?: string[];
  };
  data?: {
    customer_id?: string[];
    amount?: string[];
    status?: string[];
  };
};

//Define a schema that matches the shape of the form object.
//This schema will validate the formData before saving it to a database.
/*const FormSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  amount: z.coerce.number(), //This field is specifically set to coerce (change) from a string to a number while also validating its type.
  status: z.enum(["pending", "paid"]),
  date: z.string(),
});*/
const FormSchema = z.object({
  id: z.string(),
  customer_id: z.string({
    invalid_type_error: "Please select a customer.",
  }),
  amount: z.coerce
    .number()
    .gt(0, { message: "Please enter an amount greater than $0." }),
  status: z.enum(["pending", "paid"], {
    invalid_type_error: "Please select an invoice status.",
  }),
  date: z.string(),
});

// Use Zod to update the expected types
const CreateInvoiceSchema = FormSchema.omit({ id: true, date: true });
const UpdateInvoiceSchema = FormSchema.omit({ id: true, date: true });

export async function createInvoiceAction(
  prevState: State, //contains the state passed from the useActionState hook.
  formData: FormData,
) {
  const data = {
    customer_id: formData.get("customer_id"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  };

  // Validate the form fields using Zod:
  //const { customer_id, amount, status } = CreateInvoiceSchema.parse(data); // Without error message handling
  const validatedFields = CreateInvoiceSchema.safeParse(data);
  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      message: "Missing Fields. Failed to Create Invoice.",
      errors: validatedFields.error.flatten().fieldErrors,
      data: data,
    };
  }

  const { customer_id, amount, status } = validatedFields.data;

  const amountInCents = amount * 100;
  //Create a new date with the format "YYYY-MM-DD" for the invoice's creation date:
  const date = new Date().toISOString().split("T")[0];
  const invoice: Invoice = {
    id: "",
    customer_id: customer_id,
    amount: amountInCents,
    status: status,
    date: date,
  };

  await createInvoice(invoice);
  //Since we're updating the data displayed in the invoices route,
  // we clear the client-side router cache that stores the route segments in the user's browser for a time,
  // and trigger a new request to the server.
  revalidatePath("/admin/dashboard/invoices");
  redirect("/admin/dashboard/invoices");
}

export async function updateInvoiceAction(
  id: string,
  prevState: State, //contains the state passed from the useActionState hook.
  formData: FormData,
) {
  const data = {
    customer_id: formData.get("customer_id"),
    amount: formData.get("amount"),
    status: formData.get("status"),
  };

  // Validate the form fields using Zod:
  const validatedFields = UpdateInvoiceSchema.safeParse(data);
  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      message: "Missing Fields. Failed to Create Invoice.",
      errors: validatedFields.error.flatten().fieldErrors,
      data: data,
    };
  }

  const { customer_id, amount, status } = validatedFields.data;

  const amountInCents = amount * 100;
  const invoice: Invoice = {
    id: id,
    customer_id: customer_id,
    amount: amountInCents,
    status: status,
    date: "",
  };

  await updateInvoice(invoice);
  //clear the client cache and make a new server request.
  revalidatePath("/admin/dashboard/invoices");
  redirect("/admin/dashboard/invoices");
}

export async function deleteInvoiceAction(id: string) {
  await deleteInvoice(id);
  //Since this action is being called in the /dashboard/invoices path, we don't need to call redirect.
  //Calling revalidatePath will trigger a new server request and re-render the table.
  revalidatePath("/admin/dashboard/invoices");
}
