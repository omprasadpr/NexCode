import axios from "axios"

const axiosClient = axios.create({
    baseURL: 'https://nexcode-a7g6.onrender.com' || 'http://localhost:3000',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});


export default axiosClient;

