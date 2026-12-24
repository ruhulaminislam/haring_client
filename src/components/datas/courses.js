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

// Update a course (instructor owner only)
export const updateCourse = async (id, course) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/courses/${id}`;
  const response = await allauthFetch(api, "PATCH", course);
  return response;
}

// Delete a course (admin only)
export const deleteCourse = async (id) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/courses/${id}`;
  const response = await allauthFetch(api, "DELETE");
  return response;
}



