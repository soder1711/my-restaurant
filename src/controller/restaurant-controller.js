import {restaurantRow, restaurantModal} from "../view/restaurant-view.js";
import {fetchRestaurants, getDailyMenu, getWeeklyMenu} from "../model/restaurant-model.js";
import {initMap, renderMapMarkers, setUserPosition} from "../view/map-view.js";

const table = document.querySelector("table");
const dialog = document.querySelector("dialog");
const cityFilter = document.querySelector("#city-filter");
const favoritesButton = document.querySelector("#favorites-btn");
const emptyMessage = document.querySelector("#empty-message");

let restaurants = [];
let displayedRows = [];

let favorites = new Set(JSON.parse(localStorage.getItem("favorites") || "[]"));

const filterState = {
    company: "all",
    city: "all",
    favoritesOnly: false,
};

const saveFavorites = () => {
    localStorage.setItem("favorites", JSON.stringify([...favorites]));
}

const toggleFavorite = (restaurant, row) => {
    if (favorites.has(restaurant._id)) {
        favorites.delete(restaurant._id);
    } else {
        favorites.add(restaurant._id);
    }
    saveFavorites();
    if (filterState.favoritesOnly) {
        renderTable();
    }
    row.classList.toggle("favorite");
}

const populateCityFilter = () => {
    const cities = [...new Set(restaurants.map((restaurant) => restaurant.city))]
        .filter((city) => city && city !== "-")
        .sort((a, b) => a.localeCompare(b));
    cities.forEach((city) => {
        const option = document.createElement("option");
        option.value = city;
        option.textContent = city;
        cityFilter.appendChild(option);
    });
}

const createRow = (restaurant) => {
    const row = restaurantRow(restaurant);
    if (favorites.has(restaurant._id)) {
        row.classList.add("favorite");
    }
    row.querySelector(".favorite-btn").addEventListener("click", (event) => {
        event.stopPropagation();
        toggleFavorite(restaurant, row);
    });
    row.addEventListener("click", () => openRestaurant(restaurant, row));
    return row;
}

const getRestaurants = async () => {
    restaurants = await fetchRestaurants();
    restaurants.sort((a, b) => a.name.localeCompare(b.name));
    populateCityFilter();
    renderTable();
    locateUser();
}

const renderMenu = async (restaurant, menuType) => {
    try {
        const menu = menuType === "weekly" ? await getWeeklyMenu(restaurant) : await getDailyMenu(restaurant);
        dialog.innerHTML = restaurantModal(restaurant, menu, menuType);
    }
    catch (error) {
        dialog.innerHTML = `<h2>Something totally went wrong teehee</h2><p>Failed to retrieve the menu.</p>`;
    }
    dialog.innerHTML += `<button id="close">Close</button>`;
    bindDialogButtons(restaurant, menuType);
}

const bindDialogButtons = (restaurant, menuType) => {
    document.querySelector('#close').addEventListener('click', () => {
        dialog.close();
    });
    dialog.querySelectorAll('.menu-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
            if (tab.dataset.menu !== menuType) {
                renderMenu(restaurant, tab.dataset.menu);
            }
        });
    });
}

const openRestaurant = async (restaurant, row) => {
    const highlighted = document.querySelectorAll('.highlight');
    highlighted.forEach(element => element.classList.remove('highlight'));
    row.classList.add('highlight');
    await renderMenu(restaurant, "daily");
    dialog.showModal();
}

const getFilteredRestaurants = () => {
    const {company, city, favoritesOnly} = filterState;
    return restaurants
        .filter((restaurant) => company === "all" || restaurant.company?.toLowerCase() === company)
        .filter((restaurant) => city === "all" || restaurant.city === city)
        .filter((restaurant) => !favoritesOnly || favorites.has(restaurant._id));
}

const renderTable = () => {
    displayedRows.forEach((row) => row.remove());
    const filtered = getFilteredRestaurants();
    displayedRows = filtered.map((restaurant) => {
        const row = createRow(restaurant);
        table.appendChild(row);
        return row;
    });
    emptyMessage.hidden = displayedRows.length > 0;
    renderMapMarkers(filtered);
}

const filterButtons = document.querySelectorAll(".filter-btn");
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active-filter"));
        button.classList.add("active-filter");
        filterState.company = button.dataset.company;
        renderTable();
    });
});

favoritesButton.addEventListener("click", () => {
    filterState.favoritesOnly = !filterState.favoritesOnly;
    favoritesButton.classList.toggle("active-filter", filterState.favoritesOnly);
    renderTable();
});

cityFilter.addEventListener("change", () => {
    filterState.city = cityFilter.value;
    renderTable();
});

const locateUser = () => {
    if (!navigator.geolocation) {
        return;
    }
    navigator.geolocation.getCurrentPosition((position) => {
        setUserPosition(position.coords);
        renderMapMarkers(getFilteredRestaurants());
    }, (error) => {
        console.error("locateUser:", error.message);
    });
}

initMap();
getRestaurants();