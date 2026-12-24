import { allauthFetch } from "./core";

export const addCourse = async (courses) => {
  const api = `${process.env.NEXT_PUBLIC_SERVER_URL}/courses`;
  const response = await allauthFetch(api, "POST", courses);
  return response;
}
//public api
export const getAllCourses = async () => {
  const getCoursesApi = `${process.env.NEXT_PUBLIC_SERVER_URL}/courses`;
  const response = await getCoursesApi.json()
  return response;
}