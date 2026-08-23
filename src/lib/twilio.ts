import twilio from "twilio";

const accountSid = process.env.twilio_ACCOUNT_SID;
const authToken = process.env.Auth_token;
const verifyServiceSid = process.env.Verify_Service_SID;

if (!accountSid || !authToken || !verifyServiceSid) {
  throw new Error(
    "Variables Twilio manquantes : twilio_ACCOUNT_SID, Auth_token, Verify_Service_SID",
  );
}

const client = twilio(accountSid, authToken);

export async function sendVerificationCode(phone: string): Promise<void> {
  await client.verify.v2
    .services(verifyServiceSid!)
    .verifications.create({
      to: phone,
      channel: "sms",
    });
}

export async function verifyCode(
  phone: string,
  code: string,
): Promise<boolean> {
  try {
    const verification = await client.verify.v2
      .services(verifyServiceSid!)
      .verificationChecks.create({
        to: phone,
        code,
      });

    return verification.status === "approved";
  } catch (error) {
    console.error("Erreur vérification Twilio :", error);
    return false;
  }
}