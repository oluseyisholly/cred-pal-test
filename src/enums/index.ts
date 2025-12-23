/** @format */

export enum BottleTypes {
    Pet = "pet",
    Can = "can",
    Bottle = "bottle",
}

export const BottleTypeValues = Object.values(BottleTypes)

export enum ScheduleStatus {
    Ongoing = "ongoing",
    Completed = "completed",
    Canceled = "canceled",
    Request = "request",
}

export enum CreditTransactionStatus {
    Pending = "pending",
    Completed = "completed",
    Reversed = "reversed",
}

export enum CreditTransactionType {
    Earned = "earned",
    BankTransfer = "bank_transfer",
    Voucher = "voucher",
    Donation = "donation",
}

export const ScheduleStatusValues = Object.values(ScheduleStatus)

export enum ScheduleStatus1 {
    Ongoing = "ongoing",
    Completed = "completed",
    Request = "request",
}
