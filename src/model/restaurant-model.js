import {baseUrl} from "../config/variables.js";
import {fetchData} from "../utils/http.js";

const fetchRestaurants = async () => {
    return await fetchData(`${baseUrl}/restaurants`);
}

const getMenu = async (restaurant) => {
    return fetchData(`${baseUrl}/restaurants/daily/${restaurant._id}/en`);
}

export {fetchRestaurants, getMenu};