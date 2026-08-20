const BRIDGE_URL = process.env.PAYMENT_BRIDGE_URL!;
const BRIDGE_SECRET = process.env.PAYMENT_BRIDGE_SECRET!;

export type InitiatePaymentParams = {
  amount: number;
  currency?: string;
  demande_id: string;
  description?: string;
  client_phone_number?: string;
  client_first_name?: string;
  client_last_name?: string;
  client_email?: string;
  success_url?: string;
  failed_url?: string;
  notify_url?: string;
};

export type InitiatePaymentResponse = {
  success: boolean;
  payment_url?: string;
  merchant_transaction_id?: string;
  notify_token?: string;
  error?: string;
};

export async function initiatePayment(
  params: InitiatePaymentParams
): Promise<InitiatePaymentResponse> {
  try {
    const res = await fetch(`${BRIDGE_URL}/initiate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-bridge-secret": BRIDGE_SECRET,
      },
      body: JSON.stringify(params),
    });

    const data = await res.json();

    if (!res.ok) {
      return { success: false, error: data.error || "Erreur inconnue" };
    }

    return {
      success: true,
      payment_url: data.payment_url,
      merchant_transaction_id: data.merchant_transaction_id,
      notify_token: data.notify_token,
    };
  } catch (error) {
    console.error("Erreur initiatePayment:", error);
    return { success: false, error: "Erreur de connexion au pont" };
  }
}

export async function checkPaymentStatus(
  merchant_transaction_id: string
): Promise<{ status: string; amount?: number } | null> {
  try {
    const res = await fetch(
      `${BRIDGE_URL}/check-status/${merchant_transaction_id}`,
      {
        headers: { "x-bridge-secret": BRIDGE_SECRET },
      }
    );

    if (!res.ok) return null;

    const data = await res.json();
    return { status: data.status, amount: data.amount };
  } catch (error) {
    console.error("Erreur checkPaymentStatus:", error);
    return null;
  }
}