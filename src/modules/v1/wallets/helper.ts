/** @format */

import { Transaction } from "sequelize"
import { AlatDetails, IWallet } from "../../../types"
import WalletService from "./service"
import { catchError } from "../../common/utils"
import { TransactionService } from "../transactions/service"
import { generateRerence } from "../transactions/helper"

export const generateFakeAccountNumber = (): string => {
    return Math.floor(1000000000 + Math.random() * 9000000000).toString()
}

export const issueWallet = async (
    userId: string,
    alatDetails: AlatDetails
): Promise<IWallet | null> => {
    try {
        let result;
        const wallet = await new WalletService({ user: userId }).findOne()
        if (!wallet) {
            result = await new WalletService({}).create({
                user: userId,
                balance: 0,
                ledgerBalance: 0,
                bank: {
                    accountName: alatDetails.accountName,
                    accountNumber: alatDetails.accountNumber,
                    bankName: "Wema",
                    id: alatDetails.id,
                },
            })
        } else {
            result = await new WalletService({ id: String(wallet.id) }).update({
                bank: {
                    accountName: alatDetails.accountName,
                    accountNumber: alatDetails.accountNumber,
                    bankName: "Wema",
                    id: alatDetails.id,
                },
            })
        }

        return result
    } catch (error) {
        console.log(error, "ISSUE WALLET ERROR")
        return null
    }
}

type Props = {
    userId: string
    session: Transaction
    amount: number
    subDistrictId: string
    pendingTransaction: boolean
    fullyPaid: boolean
    plotId: string;
    transactionMeta?: Record<string, any>
}

export const debitWallet = async (params: Props) => {
    const { userId, session, amount } = params
    const wallet = await new WalletService({ user: userId }).findOne(
        undefined,
        session
    )

    if (!wallet)
        throw catchError("You cannot perform this operation at this moment")
    if (Number(amount) > Number(wallet.balance))
        throw catchError("Insufficient balance")

    const transaction = await new TransactionService({}).create(
        {
            subDistrictId: params.subDistrictId,
            trxId: generateRerence(),
            investorId: userId,
            type: 'debit',
            amount: params.amount,
            trxStatus: "received", //received, pending, failed
            paymentMethod: "wallet",
            paymentStatus: params.fullyPaid ? "fully-paid" : "partially-paid",
            hasFullyPaid: params.fullyPaid,
            plotId: params.plotId,
            meta: {
                ...params.transactionMeta,
            },
        },
        session
    )
    const [currentWallet] = await Promise.all([
        new WalletService({ id: wallet.id }).update(
            {
                balance: Number(wallet.balance) - Number(amount),
                ledgerBalance: Number(wallet.ledgerBalance) - Number(amount),
            },
            session
        ),
    ])

    return { currentWallet, transaction }
}

type CreditProps = {
    userId: string
    session: Transaction
    amount: number
    txId: string
    transactionMeta?: Record<string, any>
}

export const creditWallet = async (params: CreditProps) => {
    const { userId, session, amount } = params
    const wallet = await new WalletService({ user: userId }).findOne(
        undefined,
        session
    )

    if (!wallet)
        throw catchError("You cannot perform this operation at this moment")

    const transaction = await new TransactionService({}).create(
        {
            trxId: params.txId || generateRerence(),
            investorId: userId,
            amount: params.amount,
            trxStatus: "successful", //received, pending, failed
            paymentMethod: "wallet",
            paymentStatus: "fully-paid",
            hasFullyPaid: true,
            type: "credit",
            meta: {
                ...params.transactionMeta,
            },
        },
        session
    )

    const [currentWallet] = await Promise.all([
        new WalletService({ id: wallet.id }).update(
            {
                balance: Number(wallet.balance) + Number(amount),
                ledgerBalance: Number(wallet.ledgerBalance) + Number(amount),
            },
            session
        ),
    ])

    return { currentWallet, transaction }
}
