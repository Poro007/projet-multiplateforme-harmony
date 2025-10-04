import axios from "axios";

const apiBaseUrl = "http://localhost:8000/api";

/**
 * get toutes les salons de la bd
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getSalons(token) {
    return axios.get(`${apiBaseUrl}/salons`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then((response) => response.data);
}

/**
 * get un salon par son id
 * @param salonId
 * @param token
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getSalonsById(salonId, token) {
    return axios.get(`${apiBaseUrl}/salons/${salonId}` , {
        headers : {
            Authorization: `Bearer ${token}`
        }
    })
        .then((response) => response.data);
}

/**
 * get les salons d'un user
 * @param userId
 * @param token
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getSalonsByUser(userId, token) {
    return axios.get(`${apiBaseUrl}/salons_members/${userId}/salons` , {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then((response) => response.data);
}

/**
 * get les membres d'un salon
 * @param salonId
 * @param token
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getUserBySalon(salonId, token) {
    return axios.get(`${apiBaseUrl}/salons_members/${salonId}/members`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then((response) => response.data);
}

/**
 * create un salon
 * @param salon
 * @param token
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function createSalon(salon, token) {
    return axios.post(`${apiBaseUrl}/salons`, salon , {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then((response) => response.data);
}

/**
 * ajoute un membre à un salon
 * @param salon_id
 * @param user_id
 * @param token
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function addMemberToSalon(salon_id, user_id, token) {
    return axios.post(`${apiBaseUrl}/salons_members/salons/members`
    , {user_id, salon_id}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
        })
        .then((response) => response.data);
}

