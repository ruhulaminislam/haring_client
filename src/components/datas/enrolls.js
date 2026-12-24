import { allauthFetch } from "./core";

// Create a Stripe Checkout Session for the selected course (student login required)
export const createCheckoutSession = async (courseId) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/payments/create-checkout-session`;
  const response = await allauthFetch(api, "POST", { courseId });
  return response;
}