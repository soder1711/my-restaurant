const restaurantRow = (restaurant) => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${restaurant.name}</td><td>${restaurant.address}</td><td><button class="favorite-btn" aria-label="Toggle favorite">♥</button></td>`;
    return row;
}

const menuCourse = ({name, price, diets}) => {
    return `<p>${!name || name === "-" ? "Not available" : name} - ${!price || price === "-" ? "Not available" : price} - ${!diets || diets === "-" ? "Not available" : diets}</p>`;
}

const dailyMenuHTML = (menu) => {
    const {courses} = menu;
    let html = "";
    courses.forEach((course) => {
        html += menuCourse(course);
    });
    return html
}

const weeklyMenuHTML = (menu) => {
    const {days} = menu;
    let html = "";
    days.forEach(({date, courses}) => {
        html += `<h4>${date}</h4>`;
        courses.forEach((course) => {
            html += menuCourse(course);
        });
    });
    return html;
}

const restaurantModal = (restaurant, menu, menuType = "daily") => {
    const {name, address, postalCode, city, phone, company} = restaurant;
    let menuHtml  = menuType === "weekly" ? weeklyMenuHTML(menu) : dailyMenuHTML(menu);
    const menuTitle = menuType === "weekly" ? "This week's menu:" : "Today's menu:";
    return `<h2>${!name || name === "-" ? "Not available" : name}</h2>
  <p>Address: ${!address || address === "-" ? "Not available" : address}</p>
  <p>Postal code: ${!postalCode || postalCode === "-" ? "Not available" : postalCode}</p>
  <p>City: ${!city || city === "-" ? "Not available" : city}</p>
  <p>Phone: ${!phone || phone === "-" ? "Not available" : phone}</p>
  <p>Company: ${!company || company === "-" ? "Not available" : company}</p>
  <h3>${menuTitle}</h3>
  <div class="menu-tabs">
    <button class="menu-tab${menuType === "daily" ? " active" : " inactive"}" data-menu="daily">Daily</button>
    <button class="menu-tab${menuType === "weekly" ? " active" : " inactive"}" data-menu="weekly">Weekly</button>
  </div>
  ${menuHtml || "<p>No menu available today.</p>"}`;
}
export {restaurantRow, restaurantModal};