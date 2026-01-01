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
    Success = "success",
}

export enum CreditTransactionType {
    Earned = "earned",
    BankTransfer = "bank_transfer",
    Voucher = "voucher",
    Donation = "donation",
    Credit = "credit",
    Debit = "debit",
}

export const ScheduleStatusValues = Object.values(ScheduleStatus)

export enum ScheduleStatus1 {
    Ongoing = "ongoing",
    Completed = "completed",
    Request = "request",
}

export enum PickUpProgressStatus {
    accepted = '1',
    driver_arrived = '2',
    successful = '3'
}