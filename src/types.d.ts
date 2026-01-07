/** @format */

import { Request } from "express"
import { features } from "./modules/common/utils"
import {
    Model,
    ModelStatic,
    Includeable,
    FindAttributeOptions,
} from "sequelize"
import Plot from "./database/postgres/models/plot"
import AssetDocuments from "./database/postgres/models/asset-documents"
import AssetPhotos from "./database/postgres/models/asset-photos"
import {
    MakePaginateOptions,
    PaginateOptions,
    PaginationConnection,
} from "sequelize-cursor-pagination"
import PaymentTerm from "./database/postgres/models/payment-term"
import { WhereOptions } from "sequelize"
import Transaction from "./database/postgres/models/transaction"
import Investor from "./database/postgres/models/user"
import Admin from "./database/postgres/models/admin"
import SubDistrict from "./database/postgres/models/sub-district"
import District from "./database/postgres/models/district"
import Request from "twilio/lib/http/request"
import Role from "./database/postgres/models/role"
import PickUpSchedule from "./database/postgres/models/pick-up-schedule"
import PickupDate from "./database/postgres/models/pickUpDate"
import PickUpTime from "./database/postgres/models/pickUpTime"
import { PickUpProgressStatus, ScheduleStatus } from "./enums"
import User from "./database/postgres/models/user"
import Driver from "./database/postgres/models/driver"

interface DefaultAttributes {
    id?: string
    deletedAt?: string
    createdAt?: string
    updatedAt?: string
}

type TRoles = "user" | "sub-user" | string

type TUserType = "personal" | "business" | "health-institution"

interface IAuditTrail extends DefaultAttributes {
    adminId: string
    activity: string
    investorId: string
    meta: Record<string, any>
}

type UploadFile = {
    data: string
    name: string
    tempFilePath: string
    mimetype: string
}

interface IUser extends DefaultAttributes {
    firstName: string
    lastName: string
}

interface IAdmin extends DefaultAttributes {
    roleId: string
    name: string
    email: string
    phoneNumber: string
    gender: "male" | "female"
    password: string
    isActive: boolean
    meta: Record<string, any>

    role?: IRole
}

export interface IPickUpSchedule extends DefaultAttributes {
    id: string // primary key
    userId: string // the user/customer who requested pickup
    adminId?: string // assigned admin (optional if assigned later)
    driverId?: string // assigned driver (optional until assignment)

    pickUpDate: Date // scheduled date
    pickUpTime: string // sc    heduled start time e.g., "15:00"
    latestPickUpTime: string
    address: string // pickup location

    status: ScheduleStatus

    itemSnap?: string

    altStatus: PickUpProgressStatus
    latitude: number
    longitude: number
    pickUpCode: string

    description?: string // optional notes
}

export interface IPickUpScheduleItem extends DefaultAttributes {
    id: string // primary key
    scheduleId: string // links to PickupSchedule
    item: string
    quantity: number
    creditPerItem: number // price per unit
    description?: string // optional notes
}

export interface IPickUpAddress extends DefaultAttributes {
    latitude: number
    longitude: number
    addressLine: string
    userId: string
}

export interface IPickUpTime extends DefaultAttributes {
    id: string
    time: string
    isAvailable: boolean
    pickupDateId: string
    latestTime: string
}

export interface timeRange {
    time: string
    latestTime: string
}

export interface ICreditTransaction extends DefaultAttributes {
    userId: string
    pickUpId: string
    type: string
    status: string
    documentUrl?: string
    amount: number
    details: string
}
export interface IPickUpDate extends DefaultAttributes {
    id: string
    date: string
    isActive: boolean
}

type PaymentTerm = {
    percentage: string
    term: string
    isPaid?: boolean
    termValue?: number
}

interface PlotDefaultAttributes {
    id?: string
    density: string
    district: string
    landUse: string
    landPreference: string
    publicDocument: string
    images: string[]
    description: string
    reclaimationStartDate: Date
    completionDate: Date
    constructionStartDate: Date
    paymentTerms: PaymentTerm[]
    pricePerSqm: number

    deletedAt?: string
    createdAt?: string
    updatedAt?: string
}

interface IPurchasedPlot extends DefaultAttributes {
    offerId: string
    status: string // paid-fully, paid-half
    landSerialNo?: string
    pricePerSqm: number
    dateSold: string
    discountAdded: number
    totalPurchasePrice: number
    investorId: string
    offer?: Partial<IOffer>
    investor?: Partial<IUser>
}

interface IOffer extends Partial<PlotDefaultAttributes> {
    subDistrictId: string
    investorId: string
    phase: string
    status:
        | "request"
        | "accepted"
        | "declined"
        | "renegotiate"
        | "approval"
        | "approved"
        | "expired"
    sqmState: string | null //reserved, sold
    plotDetails: {
        numberOfPlots: number
        sqmType: string
    }[] //[{numberOfPlots: 2, sqmType: "625sqm"}]
    // landSerialNo: string
    offerDate: Date | null
    dueDate: Date | null
    numberOfPlots: number
    totalSizeSqm: number
    discountAdded: number
    totalPurchasedPrice: number
    hasMadePayment: boolean
    offerDocument: string | null
    pricePerSqm: number | null
    subDistrict?: Partial<ISubDistrict>
    investor?: Partial<IUser>
    districtId?: string
    meta?: Record<string, any>
    offerNumber: string
}

interface ISubDistrict extends PlotDefaultAttributes {
    districtId: string
    soldPlots: number
    totalSqm: number
    availableSqm: number
    pricePerSqm: number
    status: string
    plotType: string[]
    districtData?: Partial<IDistrict>
}
interface IDistrict extends DefaultAttributes {
    name: string
    phase: string
    totalSquareMeters: number
    images: string[]
    phaseId: string
    landUse: string[]
    landPreference: string[]
    density: string[]
    status?: "active" | "inactive"
    description?: string
}
interface IPhase extends DefaultAttributes {
    title: string
}

interface IUser extends DefaultAttributes {
    firstName: string
    lastName: string
    email: string
    phoneNumber: string
    countryCode: string
    isActive: boolean
    verified: boolean
    lastLoginDate: Date
    profilePhoto?: string
    defaultAddress: Record<string, string>
    meta: Record<string, any> // push notification token in meta
    creditBalance: number
}

interface IDriver extends DefaultAttributes {
    firstName: string
    lastName: string
    email: string
    phoneNumber: string
    countryCode: string
    password: string
    isActive: boolean
    verified: boolean
    driverId: string
    lastLoginDate: Date
    profilePhoto?: string
    defaultAddress: Record<string, string>
    meta: Record<string, any>
}

interface IKYC extends DefaultAttributes {
    status: "approve" | "decline" | "pending"
    bvn: string
    nin: string
    photo: string
    investor: string
    documents: {
        url: string
        type: "international-passport" | "proof-of-address"
        name: string
    }[]
    nextOfKin: {
        name: string
        relationship: string
        address: string
    }
    employer: {
        name: string
        email: string
        address: string
        phoneNumber: string
    }
    meta: Record<string, any>
}

interface IRole extends DefaultAttributes {
    name: string
    adminId: string
    permission: typeof features
    description: string
}

interface IWallet extends DefaultAttributes {
    user: string
    balance: number
    ledgerBalance: number
    bank: {
        accountName: string
        accountNumber: string
        bankName: string
        bankCode?: string
        id: string
    }
}

interface IBlog extends DefaultAttributes {
    title: string
    content: string
    author: string
    adminId: string
    status: "draft" | "published"
    files: string[]
}

interface ISettlement extends DefaultAttributes {
    accountNumber: string
    amount: number
    meta: Record<string, string>
}

interface ICounterparty extends DefaultAttributes {
    id?: string
    userId: string
    name: string
    profileType: string
    counterPartyId: string
    accountId: string
    bankCountry: string
    accountNo: string
    iban: string
    bic: string
    currency: string
    accountType: string
    meta?: any
}

type AlatDetails = {
    accountNumber: string
    accountName: string
    phoneNumber: string
    id: string
}

type AlatSettlement = {
    Data: {
        Id: string
        Amount: number
        Status: null
        Channel: string
        OrderId: string
        Currency: string
        Customer: null
        CreatedAt: Date
        FeeAmount: number
        SessionId: string
        SettledAt: Date
        UpdatedAt: Date
        BusinessId: string
        MerchantId: string
        CallbackUrl: null
        Description: null
        BusinessName: string
        MerchantName: null
        StatusReason: null
        IsStaticWallet: true
        SettlementType: null
        PaymentMethodId: number
        NgnVirtualBankCode: null
        UsdVirtualBankCode: null
        StaticAccountResponse: {
            Id: string
            Email: string
            Status: 1
            BankName: string
            CreatedAt: Date
            WalletType: number
            AccountName: string
            BusinessName: string
            AccountNumber: string
            AvailableBalance: number
        }
        UsdVirtualAccountNumber: null
        NgnVirtualBankAccountNumber: null
    }
    Status: boolean
    Message: "Success"
    StatusCode: number
}

interface ITransaction extends DefaultAttributes {
    // subDistrictId: string
    trxId: string
    subDistrictId?: string
    investorId: string
    amount: number
    trxStatus: string //received, pending, failed
    paymentMethod: string
    paymentStatus: string //fully-paid, partially-paid
    hasFullyPaid: boolean
    // paidPercentages: number[]
    meta?: Record<string, any>
    plotId?: string
    type: string // debit or credit
}

interface IRequest extends DefaultAttributes {
    // subDistrictId: string
    adminId: string
    name?: string
    requestType: string
    requestTypeOption: string
    description?: string
    status: "done" | "declined" | "pending"
    // paidPercentages: number[]
    meta?: Record<string, any>
    declineDescription?: string
    roleId: string
    customerId: string
}

interface IPayment extends DefaultAttributes {
    plotId: string
    investorId: string
    subDistrictId: string
    amountToPay: number
    amountPaid: number
    amountLeft: number
    transactions: string[]
    paymentTerms: {
        percentage: string
        term: string
        isPaid?: boolean
    }[]
    meta: Record<string, any>
}

interface INotification extends DefaultAttributes {
    message: string
    investor: string
    read: boolean
    action: string // offer sent, offer approved
    actionId: string // transactionId, offerId, etc
    actionTye: "offer" | "transaction"
    admin: string /// admin id
}

interface PaginateResponse<T> {
    totalCount: number
    edges: T[]
    pageInfo: {
        endCursor: string
        startCursor: string
        hasNextPage: boolean
        hasPreviousPage: boolean
    }
}

interface IPaginator<T> {
    query?: WhereOptions<T>
    next?: string
    prev?: string
    order?: string[][]
    limit?: number
    attributes?: FindAttributeOptions
    populate?: string
    group?: string[] | string // 👈 add group as param
    include?: Includeable | Includeable[]
    subQuery?: boolean
}

type CreateErr = (message: string, code?: number, validations?: object) => Error

declare module "express-serve-static-core" {
    export interface Request {
        user: Partial<IUser>
        admin: Partial<IAdmin> & {
            isAdmin: boolean
            permissions: typeof features
            roleName: string
        }
    }
}

type AppError = Error & {
    code: number
    name?: string
    message: string
    validations?: object | null
}

type UserToken = Partial<IUser> & {
    profileId: string
    isAdmin: boolean
    exp: number
}

type AdminToken = Partial<IAdmin> & { isAdmin: boolean; exp: number }

type NotificationProps = {
    email: string
    emailBody: string
    emailType: string
    emailSubject: string
    notificationType: "email"
    message: string
    phoneNumber: string
}

type TFeatures = {
    module: string
    permission: TPermission
}

type TPermission = {
    canCreate: boolean
    canView: boolean
    canUpdate: boolean
    canDelete: boolean
}

type TModules =
    | "Investor"
    | "Plots"
    | "Admin"
    | "Role"
    | "Wallet"
    | "Agent"
    | "Audit"
    | "Request"
    | "Blog"
type PermissionList = "canCreate" | "canView" | "canUpdate" | "canDelete"
type TPermissionToken = {
    permissions: TFeatures[]
    lga: string[]
    state: string[]
    facility: string[]
}

interface DbModels {
    Plot: ReturnType<typeof Plot>
    Transaction: ReturnType<typeof Transaction>
    User: ReturnType<typeof User>
    Driver: ReturnType<typeof Driver>
    Offer: ReturnType<typeof Offer>
    Admin: ReturnType<typeof Admin>
    SubDistrict: ReturnType<typeof SubDistrict>
    District: ReturnType<typeof District>
    Request: ReturnType<typeof Request>
    Role: ReturnType<typeof Role>
    PickUpScheduleItem: ReturnType<typeof PickUpScheduleItem>
    PickUpSchedule: ReturnType<typeof PickUpSchedule>
    PickUpDate: ReturnType<typeof PickupDate>
    PickUpTime: ReturnType<typeof PickUpTime>

    // Add other models as needed
}

export interface AssociateableModel<TModelAttributes = any>
    extends ModelStatic<Model<TModelAttributes>> {
    associate?: (models: DbModels) => void
    paginate?: (
        queryOptions: PaginateOptions<T>
    ) => Promise<PaginationConnection<T>>
}
