/** @format */

export interface CreateCounterParty {
    individual_name: Individualname
    bank_country: string
    currency: string
    sort_code: string
    account_no: string
}

interface Individualname {
    first_name: string
    last_name: string
}

export interface CreateCounterPartyResponse {
    id: string
    name: string
    profile_type: string
    state: string
    created_at: string
    updated_at: string
    accounts: Account[]
}

export interface Account {
    account_no: string
    sort_code: string
    id: string
    name: string
    bank_country: string
    currency: string
    type: string
    recipient_charges: string
}

export interface TransferBody {
    request_id: string
    account_id: string
    receiver: Receiver
    amount: number
    currency: string
    charge_bearer: string
    reference: string
}

interface Receiver {
    counterparty_id: string
    account_id: string
}
