import axios from "axios";

const apiBaseUrl = "http://localhost/api";

/**
 * get toutes les salons de la bd
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getSalons() {
    return axios.get(`${apiBaseUrl}/salons`)
        .then((response) => response.data);
}

/**
 * get un salon par son id
 * @param salonId
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getSalonsById(salonId) {
    return axios.get(`${apiBaseUrl}/salons/${salonId}`)
        .then((response) => response.data);
}

/**
 * get les salons d'un user
 * @param userId
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getSalonsByUser(userId) {
    return axios.get(`${apiBaseUrl}/salons_members/${userId}/salons`)
        .then((response) => response.data);
}

/**
 * get les membres d'un salon
 * @param salonId
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getUserBySalon(salonId) {
    return axios.get(`${apiBaseUrl}/salons_members/${salonId}/members`)

        .then((response) => response.data);
}

export function getNonMembersBySalon(salonId) {
    return axios.get(`${apiBaseUrl}/salons_members/${salonId}/notmembers`)
        .then((response) => response.data);
}

/**
 * create un salon
 * @param salon
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function createSalon(salon) {
    return axios.post(`${apiBaseUrl}/salons`, salon)
        .then((response) => response.data);
}

/**
 * ajoute un membre à un salon
 * @param salon_id
 * @param user_id
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function addMemberToSalon(salon_id, user_id) {
    return axios.post(`${apiBaseUrl}/salons_members/salons/members`
    , {user_id, salon_id})
        .then((response) => response.data);
}

/**
 * get la liste des users de la bd
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getUsers() {
    return axios.get(`${apiBaseUrl}/users`)
        .then((response) => response.data);
}

/**
 * get un user par son id
 * @param userId
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function getUserById(userId) {
    return axios.get(`${apiBaseUrl}/users/${userId}`)
        .then((response) => response.data);
}

/**
 * create un user
 * @param userId
 * @param user
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
export function updateUser(userId, user) {
    return axios.put(`${apiBaseUrl}/users/${userId}`, user)
        .then((response) => response.data);
}



