
// Student requests to become an instructor

import { allauthFetch } from "./core";

 export const instructorRequests=async ()=>{
  const  api = `${process.env.NEXT_PUBLIC_SERVER_URL}/instructor-requests`;
  const response = await allauthFetch(api, "POST");
  return response;
}

export const getInstructorRequests=async ()=>{
  const  api = `${process.env.NEXT_PUBLIC_SERVER_URL}/instructor-requests`;
  const response = await allauthFetch(api, "GET");
  return response;
}

export const cancelInstructorRequest=async ()=>{
  const  api = `${process.env.NEXT_PUBLIC_SERVER_URL}/instructor-requests`;
  const response = await allauthFetch(api, "DELETE");
  return response;
}

export const updateInstructorRequestStatus=async (id, status, reason)=>{
  const  api = `${process.env.NEXT_PUBLIC_SERVER_URL}/instructor-requests/${id}`;
  const response = await allauthFetch(api, "PATCH", {status, reason});
  return response;
}