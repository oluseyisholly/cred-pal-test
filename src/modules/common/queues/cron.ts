import boss from ".";
import { JOB_NAMES } from "./helper";

export const cronLists = async () => {
    await boss.schedule(JOB_NAMES.DUE_PAYMENT, "0 9 * * *", { reportType: "payment" });
}
