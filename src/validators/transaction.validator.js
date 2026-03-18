import {z} from "zod";

const transferSchema=z.object({
    fromAccount:z.string().regex(/^[0-9a-fA-F]{24}$/,"Invalid sender account"),
    toAccount:z.string().regex(/^[0-9a-fA-F]{24}$/,"Invalid receiver account"),
    amount:z.number().positive("Amount must be greater than 0"),
    idempotencyKey:z.string().min(1,"Unique idempotency key is required")
})

export  {transferSchema}