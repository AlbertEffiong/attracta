import { readRecords, writeRecords } from "./storage";

const COLLECTION = "bank-details.json";

export const EMPTY_BANK_DETAILS = {
  id: "primary",
  bankName: "",
  accountName: "",
  accountNumber: "",
  sortCode: "",
  swiftCode: "",
  instructions: "",
  updatedAt: null
};

function clean(value, max = 200) {
  return String(value ?? "").trim().slice(0, max);
}

export function normalizeBankDetails(input) {
  return {
    bankName: clean(input?.bankName, 120),
    accountName: clean(input?.accountName, 120),
    accountNumber: clean(input?.accountNumber, 40),
    sortCode: clean(input?.sortCode, 40),
    swiftCode: clean(input?.swiftCode, 40),
    instructions: clean(input?.instructions, 1000)
  };
}

export function isBankConfigured(details) {
  return Boolean(
    details &&
      details.bankName &&
      details.accountName &&
      details.accountNumber
  );
}

export async function getBankDetails() {
  const records = await readRecords(COLLECTION);
  const stored =
    records.find((record) => record && record.id === "primary") ||
    records[0] ||
    {};
  return { ...EMPTY_BANK_DETAILS, ...stored, id: "primary" };
}

export async function saveBankDetails(input) {
  const details = {
    ...normalizeBankDetails(input),
    id: "primary",
    updatedAt: new Date().toISOString()
  };
  await writeRecords(COLLECTION, [details]);
  return details;
}
