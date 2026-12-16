import axios from "axios";

const api = axios.create({
  baseURL: "http://10.0.0.161:3000/api/v1",
  timeout:10000,
  headers:{
    "Content-Type":"application/json",
    Accept:'application/json',
      "ngrok-skip-browser-warning": "1"
  }
});

export default api;