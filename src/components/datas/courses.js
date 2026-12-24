import { allauthFetch } from "./core";

export const addCourse = async (courses) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/courses`;
  const response = await allauthFetch(api, "POST", courses);
  return response;
}
//public api
export const getAllCourses = async (params = {}) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, value);
    }
  });

  const queryString = query.toString();
  const getCoursesApi = `${process.env.NEXT_PUBLIC_SERVER_URL}/courses${
    queryString ? `?${queryString}` : ""
  }`;


  const response = await fetch(getCoursesApi, { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Failed to fetch courses");
  }

  return response.json();
};

// Get a single course by ID login required
export const getCourseById = async (id) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/courses/${id}`;
  const response = await allauthFetch(api, "GET");
  return response;
}

// Create a Stripe Checkout Session for the selected course (student login required)
export const createCheckoutSession = async (courseId) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/payments/create-checkout-session`;
  const response = await allauthFetch(api, "POST", { courseId });
  return response;
}

