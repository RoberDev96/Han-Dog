import { CheckoutClient } from "@/components/store/CheckoutClient";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function CheckoutPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("store_settings")
    .select("payment_transfer_alias, payment_cash, payment_transfer, is_open")
    .eq("id", 1)
    .single();
  if (error)
    throw new Error(`Could not load store payment settings: ${error.message}`);
  return (
    <CheckoutClient
      transferAlias={data.payment_transfer_alias}
      paymentCash={data.payment_cash}
      paymentTransfer={data.payment_transfer}
      isOpen={data.is_open}
    />
  );
}
