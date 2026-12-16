import axios from "axios";
import { API_URL } from "./config";

export const makeRequest = axios.create({
  baseURL: API_URL + "/",
  withCredentials: true,
});
