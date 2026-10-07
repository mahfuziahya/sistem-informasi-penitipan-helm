import { z } from "zod";

export const checkInSchema = z
  .object({
    plateNumber: z.string().trim().max(15, "Nomor plat maksimal 15 karakter").optional().nullable(),

    customerName: z.string().trim().max(100, "Nama penitip maksimal 100 karakter").optional().nullable(),
  })
  .refine(
    (data) => {
      const hasPlate = !!data.plateNumber?.trim();
      const hasName = !!data.customerName?.trim();

      return hasPlate || hasName;
    },
    {
      message: "Nomor plat atau nama penitip wajib diisi",
    },
  );
