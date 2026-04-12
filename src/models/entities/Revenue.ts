// This file contains type definitions for the data.
// It describes the shape of the data, and what data type each property should accept.
// For simplicity, we're manually defining these types.
// However, these types are generated automatically if you're using an ORM such as Prisma.

export type Revenue = {
    month: string;
    revenue: number;
};
