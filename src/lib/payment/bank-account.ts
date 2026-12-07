import "server-only";

export interface DojoBankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  paymentNote: string;
}

export function getDojoBankAccount(): DojoBankAccount {
  return {
    bankName: process.env.DOJO_BANK_NAME || "Bank BCA",
    accountNumber: process.env.DOJO_BANK_ACCOUNT || "1234-5678-90",
    accountHolder: process.env.DOJO_BANK_HOLDER || "Bendahara SMART DOJO",
    paymentNote:
      process.env.DOJO_PAYMENT_NOTE ||
      "Transfer sesuai nominal tagihan atau bayar tunai/QRIS langsung di sekretariat dojo, lalu unggah bukti transfer untuk diverifikasi admin.",
  };
}
