import { allauthFetch } from "./core";

// Get all users (admin only)
export const getUsers = async () => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/users`;
  const response = await allauthFetch(api, "GET");
  return response;
}

// Block or unblock a user (admin only)
export const updateUserStatus = async (id, isBlocked) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/users/${id}/status`;
  const response = await allauthFetch(api, "PATCH", { isBlocked });
  return response;
}
