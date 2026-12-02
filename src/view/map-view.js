let map = null;
let mapMarkers = [];
let nearestHighlight = null;
let userPosition = null;

const initMap = () => {
    map = L.map("map").setView([64.5, 26], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
}

const distanceKm = (lat1, lon1, lat2, lon2) => {
    const toRadians = (degrees) => degrees * Math.PI / 180;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const highlightNearest = (restaurants) => {
    if (nearestHighlight) {
        nearestHighlight.remove();
        nearestHighlight = null;
    }
    if (!userPosition) {
        return;
    }
    const {latitude, longitude} = userPosition;
    const nearest = restaurants
        .filter((restaurant) => restaurant.location)
        .reduce((best, restaurant) => {
            const [lon, lat] = restaurant.location.coordinates;
            const distance = distanceKm(latitude, longitude, lat, lon);
            return distance < best.distance ? {restaurant, distance} : best;
        }, {restaurant: null, distance: Infinity});
    if (!nearest.restaurant) {
        return;
    }
    const [lon, lat] = nearest.restaurant.location.coordinates;
    nearestHighlight = L.circleMarker([lat, lon], {
        radius: 14,
        color: "#c0392b",
        fillColor: "#c0392b",
        fillOpacity: 0.35,
        weight: 2,
    }).addTo(map);
    nearestHighlight.bindPopup(`<b>${nearest.restaurant.name}</b><br>Nearest to you (${nearest.distance.toFixed(1)} km)`);
}

const renderMapMarkers = (restaurants) => {
    mapMarkers.forEach((marker) => marker.remove());
    mapMarkers = restaurants
        .filter((restaurant) => restaurant.location)
        .map((restaurant) => {
            const [longitude, latitude] = restaurant.location.coordinates;
            const marker = L.marker([latitude, longitude]).addTo(map);
            marker.bindPopup(`<h3>${restaurant.name}</h3><p>${restaurant.address}, ${restaurant.city}</p>`);
            return marker;
        });
    highlightNearest(restaurants);
}

const setUserPosition = (coords) => {
    userPosition = coords;
}

export {initMap, renderMapMarkers, setUserPosition};