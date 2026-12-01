import {restaurantRow, restaurantModal} from "../view/restaurant-view.js";
import {fetchRestaurants, getDailyMenu, getWeeklyMenu} from "../model/restaurant-model.js";

const table = document.querySelector("table");
const dialog = document.querySelector("dialog");

let restaurants = [];
let displayedRows = [];

let favorites = new Set(JSON.parse(localStorage.getItem("favorites") || "[]"));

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
    row.classList.toggle("favorite");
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
    const sortedRestaurants = restaurants.sort((a, b) => a.name.localeCompare(b.name));
    for (let restaurant of sortedRestaurants) {
        const row = createRow(restaurant);
        table.appendChild(row);
        displayedRows.push(row);
    }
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

const renderTable = (company = "all") => {
    displayedRows.forEach((row) => row.remove());
    displayedRows = restaurants
        .filter((restaurant) => company === "all" || restaurant.company?.toLowerCase() === company)
        .map((restaurant) => {
            const row = createRow(restaurant);
            table.appendChild(row);
            return row;
        });
};

const filterButtons = document.querySelectorAll(".filter-btn");
filterButtons.forEach(button => {
    button.addEventListener("click", async() => {
        const selected = document.querySelectorAll(".active-filter");
        selected.forEach(element => element.classList.remove("active-filter"));
        button.classList.add("active-filter");
        renderTable(button.dataset.company);
    });
});

getRestaurants();