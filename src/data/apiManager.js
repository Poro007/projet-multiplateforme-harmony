import axios from "axios";

const apiBaseUrl = "http://localhost/api";

export default function getSalons() {
    return axios.get(`${apiBaseUrl}/salons`)
        .then((response) => response.data);
}