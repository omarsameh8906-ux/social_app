import {z}from "zod";
import { languageEnum } from "../../common/enum";
import { generalValidationFields } from "../../common/utlis";

export const sendFriendRequest = (lang: languageEnum) => {
    return z.object({
        body: z.strictObject({
            receivedId: generalValidationFields.id(lang),
            note: z.string().optional()
        }),
    });
};
export const acceptFriendRequest = (lang: languageEnum) => {
    return z.object({
        params: z.strictObject({
            friendRequestId: generalValidationFields.id(lang),
        }),
    });
};