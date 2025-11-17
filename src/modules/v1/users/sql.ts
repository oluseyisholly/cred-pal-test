export const downloadSQL = (search: string) => {
    let query = `SELECT "firstName", "lastName", email, "phoneNumber", city, country, "meta"->>'name' as companyName, "meta"->>'address' as companyAddress, "meta"->>'rcNumber' as rcNumber, "meta"->>'accountNumber' as accountNumber FROM zold_investors WHERE "zold_investors"."isActive"=true AND "zold_investors"."deletedAt" IS NULL`
    
    if (search) {
        query = query + `AND
        (("zold_investors"."firstName" ILIKE :search OR "zold_investors"."lastName" ILIKE :search OR "zold_investors"."email" ILIKE :search OR "zold_investors"."phoneNumber" ILIKE :search OR LOWER(("meta"->>'accountNumber')) LIKE :search))
        `
    }

    return query;
}