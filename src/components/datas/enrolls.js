import { allauthFetch } from "./core";

// Create a Stripe Checkout Session for the selected course (student login required)
export const createCheckoutSession = async (courseId) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/payments/create-checkout-session`;
  const response = await allauthFetch(api, "POST", { courseId });
  return response;
}

// Verify a completed Stripe Checkout Session and save the enrollment
export const verifyCheckoutSession = async (sessionId) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/payments/verify-checkout-session`;
  const response = await allauthFetch(api, "POST", { sessionId });
  return response;
}

// Get all enrollments for the logged-in user (student login required)
export const getEnrollments = async () => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/enrollments`;
  const response = await allauthFetch(api, "GET");
  return response;
}

// Get all enrollments with payment info (admin only)
export const getAllEnrollments = async () => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/admin/enrollments`;
  const response = await allauthFetch(api, "GET");
  return response;
}

// Get students enrolled in the logged-in instructor's courses (instructor only)
export const getInstructorStudents = async () => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/instructor/students`;
  const response = await allauthFetch(api, "GET");
  return response;
}