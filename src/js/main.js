
const globalCountry = document.getElementById("global-country");
const globalCities = document.getElementById("global-city");
const selectedCountryFlag = document.getElementById("selected-country-flag");
const clearSelectionBtn = document.getElementById("clear-selection-btn");
const selectedDestination = document.getElementById("selected-destination");
const selectedCountryName = document.getElementById("selected-country-name");
const selectedCityName = document.getElementById("selected-city-name");
const globalSearchBtn = document.getElementById("global-search-btn");
const dashboardCountryInfo = document.getElementById("dashboard-country-info");
const globalYear = document.getElementById("global-year");



const myPlansContent = document.getElementById("plans-content");
const planFilters = document.querySelectorAll(".plan-filter");
const plansBadge = document.getElementById("plans-count");
const clearAllBtn = document.getElementById("clear-all-plans-btn");

//localStorage
let savedPlans = JSON.parse(localStorage.getItem("savedPlans")) || {
  holiday: [],
  event: [],
  longweekend: [],
};



class App {
  constructor(countryCode, name) {
    this.countryCode = countryCode;
    this.name = name;
  }

  async getCountries() {
    const response = await fetch(
      "https://date.nager.at/api/v3/AvailableCountries",
    );
    const countries = await response.json();

    return countries;
  }
  getCountryFlagUrl(countryCode) {
    return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
  }
  async getCountryDetails(countryCode) {
    const response = await fetch(
      `https://restcountries.com/v3.1/alpha/${countryCode}`,
    );
    const data = await response.json();
    return data[0];
  }
  async getWeather(lat, lon) {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`,
    );
    const data = await response.json();
    return data.current_weather; 
  }
  async getHolidays(year, countryCode) {
    const response = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`,
    );
    const holidays = await response.json();
    return holidays; 
  }
  formatDate(isoString) {
    const date = new Date(isoString);

    const options = {
      weekday: "long", 
      year: "numeric", 
      month: "long",
      day: "numeric", 
    };

    return date.toLocaleDateString("en-US", options);
  }
}

const Ob = new App(); 

async function displayCountriesSelection() {
  const countries = await Ob.getCountries();
  const htmlMarkup = countries.map(function (elem) {
    return `<option value="${elem.countryCode}">${elem.name}</option>`;
  });
  globalCountry.innerHTML += htmlMarkup.join("");
}

(function () {
  const currentDateTime = document.getElementById("current-datetime");
  const now = new Date();
  const options = {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };
  currentDateTime.innerHTML = now.toLocaleString("en-US", options);
})();

document.addEventListener("DOMContentLoaded", displayCountriesSelection);
function showNoCountryMessage() {
  const noCountryHTML = `
    <div class="d-flex flex-column text-center align-items-center justify-content-center me-auto">
      <span class="rounded-circle fs-3"><i class="fa-solid fa-calendar-xmark"></i></span>
      <h3>No Country Selected</h3>
      <p class="text-muted">Select a country from the dashboard to explore public holidays</p>
      <button class="refresh btn btn-info"><i class="fa-solid fa-globe"></i> Go To Dashboard</button>
    </div>
  `;

  document.getElementById("holidays-content").innerHTML = noCountryHTML;
  document.getElementById("events-content").innerHTML = noCountryHTML;
  document.getElementById("weather-content").innerHTML = noCountryHTML;
  document.getElementById("lw-content").innerHTML = noCountryHTML;
  document.getElementById("currency-result").innerHTML = noCountryHTML;
  document.getElementById("sun-times-content").innerHTML = noCountryHTML;
}

let hasChangedCountry = false;
globalCountry.addEventListener("change", async function () {
  hasChangedCountry = true;
  const selectedCountryCode = this.value;

  const countryDetails = await Ob.getCountryDetails(selectedCountryCode);
  const capitalCity = countryDetails.capital?.[0];

  const htmlMarkup = `<option value='${selectedCountryCode}'>${capitalCity}</option>`;
  globalCities.innerHTML = htmlMarkup;
  selectedDestination.classList.remove("hidden");

  const selectedOption = this.options[this.selectedIndex];
  selectedCountryName.innerHTML = selectedOption.text;
  selectedCityName.innerHTML = capitalCity;

  const selectedYear = globalYear.options[globalYear.selectedIndex].text;

  const flagUrl = Ob.getCountryFlagUrl(selectedCountryCode);

  selectedCountryFlag.setAttribute("src", flagUrl);
  selectedCountryFlag.setAttribute("alt", capitalCity);

  globalSearchBtn.addEventListener("click", function () {
    document
      .getElementById("dashboard-country-info-section")
      .classList.remove("hidden");

    dashboardCountryInfo.innerHTML = `
  <div class="dashboard-country-header">
    <img 
      src="${flagUrl}" 
      alt="${countryDetails.name.common}" 
      class="dashboard-country-flag"
    />

    <div class="dashboard-country-title">
      <h3>${countryDetails.name.common}</h3>
      <p class="official-name">
        ${countryDetails.name.official}
      </p>
      <span class="region">
        <i class="fa-solid fa-location-dot"></i>
        ${countryDetails.region} • ${countryDetails.subregion || ""}
      </span>
    </div>
  </div>

  <div class="dashboard-country-grid">
    <div class="dashboard-country-detail">
      <i class="fa-solid fa-building-columns"></i>
      <span class="label">Capital</span>
      <span class="value">
        ${countryDetails.capital?.[0] || "N/A"}
      </span>
    </div>

    <div class="dashboard-country-detail">
      <i class="fa-solid fa-users"></i>
      <span class="label">Population</span>
      <span class="value">
        ${countryDetails.population.toLocaleString()}
      </span>
    </div>

    <div class="dashboard-country-detail">
      <i class="fa-solid fa-ruler-combined"></i>
      <span class="label">Area</span>
      <span class="value">
        ${countryDetails.area.toLocaleString()} km²
      </span>
    </div>

    <div class="dashboard-country-detail">
      <i class="fa-solid fa-globe"></i>
      <span class="label">Continent</span>
      <span class="value">
        ${countryDetails.continents?.[0] || "N/A"}
      </span>
    </div>

    <div class="dashboard-country-detail">
      <i class="fa-solid fa-phone"></i>
      <span class="label">Calling Code</span>
      <span class="value">
        +${countryDetails.idd?.root || ""}${countryDetails.idd?.suffixes?.[0] || ""}
      </span>
    </div>

    <div class="dashboard-country-detail">
      <i class="fa-solid fa-car"></i>
      <span class="label">Driving Side</span>
      <span class="value">
        ${countryDetails.car?.side || "N/A"}
      </span>
    </div>

    <div class="dashboard-country-detail">
      <i class="fa-solid fa-calendar-week"></i>
      <span class="label">Week Starts</span>
      <span class="value">
        ${countryDetails.startOfWeek || "N/A"}
      </span>
    </div>
  </div>

  <div class="dashboard-country-extras">
    <div class="dashboard-country-extra">
      <h4><i class="fa-solid fa-coins"></i> Currency</h4>
      <div class="extra-tags">
        ${Object.values(countryDetails.currencies || {})
          .map(
            (c) =>
              `<span class="extra-tag">${c.name} (${c.symbol || ""})</span>`,
          )
          .join("")}
      </div>
    </div>

    <div class="dashboard-country-extra">
      <h4><i class="fa-solid fa-language"></i> Languages</h4>
      <div class="extra-tags">
        ${Object.values(countryDetails.languages || {})
          .map((lang) => `<span class="extra-tag">${lang}</span>`)
          .join("")}
      </div>
    </div>

    <div class="dashboard-country-extra">
      <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
      <div class="extra-tags">
        ${
          (countryDetails.borders || [])
            .map((b) => `<span class="extra-tag border-tag">${b}</span>`)
            .join("") || "<span class='extra-tag'>None</span>"
        }
      </div>
    </div>
  </div>

  <div class="dashboard-country-actions">
    <a 
      href="${countryDetails.maps.googleMaps}" 
      target="_blank" 
      class="btn-map-link"
    >
      <i class="fa-solid fa-map"></i> View on Google Maps
    </a>
  </div>
`;
    Swal.fire({
      toast: true,
      position: "bottom-end",
      icon: "success",
      title: `Exploring ${selectedOption.text}!`,
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true,
    });
  });

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      showTemporaryLoading(500);
    });
  });
  renderHolidays(selectedCountryCode , selectedYear);
  renderEvents(capitalCity);
  renderWeather(selectedCountryCode, selectedOption.text, capitalCity , selectedYear);
  renderLongWeekends(selectedCountryCode, selectedYear, selectedOption.text);
  renderSunTimes(selectedCountryCode, selectedOption.text, capitalCity);
});
clearSelectionBtn.addEventListener("click" , function(){
  document
      .getElementById("dashboard-country-info")
      .classList.add("hidden"); 
       document
      .getElementById("empty")
      .classList.remove("hidden"); 
  
      
})
globalSearchBtn.addEventListener("click" , function(){
  document
      .getElementById("dashboard-country-info")
      .classList.remove("hidden"); 
  document
      .getElementById("empty")
      .classList.add("hidden"); 
})

globalSearchBtn.addEventListener("click", function () {
  if (!hasChangedCountry) {
    Swal.fire({
      toast: true,
      position: "bottom-end",
      icon: "warning",
      title: "Please select a country first!",
      showConfirmButton: false,
      timer: 5000,
      timerProgressBar: true,
    });
    return;
  }
});

const navItems = document.querySelectorAll(".sidebar-nav .nav-item");
const views = document.querySelectorAll(".main-content .view");

navItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    navItems.forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    const viewId = item.getAttribute("data-view") + "-view";
    views.forEach((view) => view.classList.remove("active"));
    const activeView = document.getElementById(viewId);
    if (activeView) activeView.classList.add("active");
  });
});

document.addEventListener("click", function (e) {
  if (e.target.closest("button.refresh")) {
    location.reload();
  }
});

async function renderHolidays(countryCode , year) {
  const holidays = await Ob.getHolidays(2026, countryCode);
  const countryDetails = await Ob.getCountryDetails(countryCode);
  const flagUrl = Ob.getCountryFlagUrl(countryCode);
  const countryName = countryDetails.name.common;

  const holidaysContent = document.getElementById("holidays-content");
  holidaysContent.innerHTML = holidays
    .map((holiday) => {
      const dateObj = new Date(holiday.date);
      const day = dateObj.getDate();
      const month = dateObj.toLocaleString("en-US", { month: "short" });
      const weekDay = dateObj.toLocaleString("en-US", { weekday: "long" });

      return `
        <div class="holiday-card">
          <div class="holiday-card-header">
            <div class="holiday-date-box">
              <span class="day">${day}</span>
              <span class="month">${month}</span>
            </div>
            <button class="holiday-action-btn"><i class="fa-regular fa-heart"></i></button>
          </div>
          <h3>${holiday.name}</h3>
          <p class="holiday-name">${holiday.localName}</p>
          <div class="holiday-card-footer">
            <span class="holiday-day-badge"><i class="fa-regular fa-calendar"></i> ${weekDay}</span>
            <span class="holiday-type-badge">Public</span>
          </div>
        </div>
      `;
    })
    .join("");

  // ?

  const holidaySelection = document.querySelector("#holidays-selection");
  holidaySelection.innerHTML = `
    <div class="current-selection-badge">
                  <img
                    src="${flagUrl}"
                    alt="${countryName}"
                    class="selection-flag"
                  />
                  <span>${countryName}</span>
                  <span class="selection-year">${year}</span>
              </div>
  `;
  holidaySelection.classList.remove("view-header-selection");
}

async function renderEvents(city) {
  const eventsContent = document.getElementById("events-content");

  const events = [
    {
      name: `Jazz Night in ${city}`,
      image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f",
      category: "Music",
      date: "Feb 15, 2026 at 8:00 PM",
      venue: `${city} Opera House`,
      cityName: city,
      url: "#",
    },
    {
      name: `Rock Concert Live`,
      image: "https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2",
      category: "Music",
      date: "Feb 18, 2026 at 9:00 PM",
      venue: `${city} Arena`,
      cityName: city,
      url: "#",
    },
  ];

  eventsContent.innerHTML = events
    .map(
      (event) => `
      <div class="event-card">
        <div class="event-card-image">
          <img src="${event.image}" alt="${event.name}" />
          <span class="event-card-category">${event.category}</span>
          <button class="event-card-save">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <div class="event-card-body">
          <h3>${event.name}</h3>
          <div class="event-card-info">
            <div>
              <i class="fa-regular fa-calendar"></i>${event.date}
            </div>
            <div>
              <i class="fa-solid fa-location-dot"></i>${event.venue}, ${event.cityName}
            </div>
          </div>
          <div class="event-card-footer">
            
            <a href="${event.url}" class="btn-buy-ticket">
              <i class="fa-solid fa-ticket"></i> Buy Tickets
            </a>
          </div>
        </div>
      </div>
    `,
    )
    .join("");
}

async function renderWeather(countryCode, country, city, year) {
  const countryDetails = await Ob.getCountryDetails(countryCode);
  const [lat, lon] = countryDetails.latlng;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,weather_code,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,weathercode,sunrise,sunset,precipitation_probability_max&timezone=auto`;
  const res = await fetch(url);
  const data = await res.json();

  const currentWeather = data.current_weather;
  const daily = data.daily;
  const hourly = data.hourly;

  const flagUrl = Ob.getCountryFlagUrl(countryCode);

  // header selection
  const viewHeaderSelection = document.querySelector("#viewHeaderSelection");
  viewHeaderSelection.innerHTML = `
    <div class="current-selection-badge">
      <img src="${flagUrl}" alt="${city}" class="selection-flag" />
      <span> ${country} </span>
      <span class="selection-city">• ${city}</span>
    </div>
  `;
  if (!globalCountry.value) {
    viewHeaderSelection.classList.remove("view-header-selection");
  }

  const dateFormated = Ob.formatDate(currentWeather.time);

  // Weather code 
  const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Drizzle",
    53: "Drizzle",
    55: "Drizzle",
    61: "Rain",
    63: "Rain",
    65: "Rain",
    71: "Snow",
    73: "Snow",
    75: "Snow",
    80: "Rain showers",
    81: "Rain showers",
    82: "Rain showers",
    95: "Thunderstorm",
    99: "Thunderstorm with hail",
  };

  // FontAwesome icon 
  const weatherIcons = {
    0: "fa-sun",
    1: "fa-sun",
    2: "fa-cloud-sun",
    3: "fa-cloud",
    45: "fa-smog",
    48: "fa-smog",
    51: "fa-cloud-rain",
    53: "fa-cloud-rain",
    55: "fa-cloud-rain",
    61: "fa-cloud-showers-heavy",
    63: "fa-cloud-showers-heavy",
    65: "fa-cloud-showers-heavy",
    71: "fa-snowflake",
    73: "fa-snowflake",
    75: "fa-snowflake",
    80: "fa-cloud-showers-heavy",
    81: "fa-cloud-showers-heavy",
    82: "fa-cloud-showers-heavy",
    95: "fa-bolt",
    99: "fa-bolt",
  };

  
  let hourlyHTML = "";
  for (let i = 0; i < 8; i++) {
    const hourTime = new Date(hourly.time[i]).getHours();
    const hourLabel =
      i === 0
        ? "Now"
        : hourTime > 12
          ? `${hourTime - 12} PM`
          : `${hourTime} AM`;
    const hourCode = hourly.weather_code[i];
    hourlyHTML += `
      <div class="hourly-item ${i === 0 ? "now" : ""}">
        <span class="hourly-time">${hourLabel}</span>
        <div class="hourly-icon">
          <i class="fa-solid ${weatherIcons[hourCode] || "fa-sun"}"></i>
        </div>
        <span class="hourly-temp">${hourly.temperature_2m[i]}°</span>
      </div>
    `;
  }

  let forecastHTML = "";
  for (let i = 0; i < 7; i++) {
    const date = new Date(daily.time[i]);
    const dayLabel =
      i === 0
        ? "Today"
        : date.toLocaleDateString("en-US", { weekday: "short" });
    const dayDate = date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });
    const dayCode = daily.weathercode[i];
    const precip = daily.precipitation_probability_max[i] || 0;
    forecastHTML += `
      <div class="forecast-day ${i === 0 ? "today" : ""}">
        <div class="forecast-day-name">
          <span class="day-label">${dayLabel}</span>
          <span class="day-date">${dayDate}</span>
        </div>
        <div class="forecast-icon">
          <i class="fa-solid ${weatherIcons[dayCode] || "fa-sun"}"></i>
        </div>
        <div class="forecast-temps">
          <span class="temp-max">${daily.temperature_2m_max[i]}°</span>
          <span class="temp-min">${daily.temperature_2m_min[i]}°</span>
        </div>
        <div class="forecast-precip">
          <i class="fa-solid fa-droplet"></i>
          <span>${precip}%</span>
        </div>
      </div>
    `;
  }

 
  const weatherContent = document.getElementById("weather-content");
  weatherContent.innerHTML = `
    <!-- Current Weather Hero -->
    <div class="weather-hero-card weather-sunny">
      <div class="weather-location">
        <i class="fa-solid fa-location-dot"></i>
        <span> ${city} </span>
        <span class="weather-time">${dateFormated}</span>
      </div>
      <div class="weather-hero-main">
        <div class="weather-hero-left">
          <div class="weather-hero-icon">
            <i class="fa-solid ${weatherIcons[currentWeather.weathercode] || "fa-sun"}"></i>
          </div>
          <div class="weather-hero-temp">
            <span class="temp-value">${currentWeather.temperature}</span>
            <span class="temp-unit">°C</span>
          </div>
        </div>

        <!-- Weather Right (dynamic) -->
        <div class="weather-hero-right">
          <div class="weather-condition">${weatherCodes[currentWeather.weathercode] || "Unknown"}</div>
          <div class="weather-feels">Feels like ${currentWeather.temperature}°C</div>
          <div class="weather-high-low">
            <span class="high"><i class="fa-solid fa-arrow-up"></i> ${daily.temperature_2m_max[0]}°</span>
            <span class="low"><i class="fa-solid fa-arrow-down"></i> ${daily.temperature_2m_min[0]}°</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Hourly Forecast -->
    <div class="weather-section">
      <h3 class="weather-section-title">
        <i class="fa-solid fa-clock"></i> Hourly Forecast
      </h3>
      <div class="hourly-scroll">
        ${hourlyHTML}
      </div>
    </div>

    <!-- 7-Day Forecast -->
    <div class="weather-section">
      <h3 class="weather-section-title">
        <i class="fa-solid fa-calendar-week"></i> 7-Day Forecast
      </h3>
      <div class="forecast-list">
        ${forecastHTML}
      </div>
    </div>
  `;

  const EventsSelection = document.querySelector("#view-header-events");
  EventsSelection.innerHTML = `
    <div class="current-selection-badge">
                  <img
                    src="${flagUrl}"
                    alt="${country}"
                    class="selection-flag"
                  />
                  <span>${country}</span>
                  <span class="selection-year">${year}</span>
              </div>
  `;
  EventsSelection.classList.remove("view-header-selection");
}

async function renderLongWeekends(countryCode, year = 2026, country) {
  const longWeekendsView = document.getElementById("long-weekends-view");
  const flagUrl = Ob.getCountryFlagUrl(countryCode);

  const res = await fetch(
    `https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`
  );
  const longWeekends = await res.json();

  const formatRange = (start, end) =>
    `${new Date(start).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })} - ${new Date(end).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;

 
  longWeekendsView.innerHTML = `
    <div class="view-header-card gradient-orange">
      <div class="view-header-icon">
        <i class="fa-solid fa-umbrella-beach"></i>
      </div>
      <div class="view-header-content">
        <h2>Long Weekend Finder</h2>
        <p>Find holidays near weekends - perfect for planning mini-trips!</p>
      </div>
      <!-- Added ID here -->
      <div id="viewLwSelection" class="view-header-selection">
        <div class="current-selection-badge">
          <img src="${flagUrl}" class="selection-flag" />
          <span>${countryCode}</span>
          <span class="selection-year">${year}</span>
        </div>
      </div>
    </div>

    <div class="lw-grid">
      ${longWeekends
        .map((lw, index) => {
          const bridgeRequired = lw.extraDays > 0;
          const daysCount =
            (new Date(lw.endDate) - new Date(lw.startDate)) /
              (1000 * 60 * 60 * 24) +
            1;

          const days = [];
          let d = new Date(lw.startDate);
          while (d <= new Date(lw.endDate)) {
            days.push(new Date(d));
            d.setDate(d.getDate() + 1);
          }

          return `
            <div class="lw-card">
              <div class="lw-card-header">
                <span class="lw-badge">
                  <i class="fa-solid fa-calendar-days"></i> ${daysCount} Days
                </span>
                <button class="holiday-action-btn">
                  <i class="fa-regular fa-heart"></i>
                </button>
              </div>

              <h3>Long Weekend #${index + 1}</h3>

              <div class="lw-dates">
                <i class="fa-regular fa-calendar"></i>
                ${formatRange(lw.startDate, lw.endDate)}
              </div>

              <div class="lw-info-box ${
                bridgeRequired ? "warning" : "success"
              }">
                <i class="fa-solid ${
                  bridgeRequired ? "fa-info-circle" : "fa-check-circle"
                }"></i>
                ${
                  bridgeRequired
                    ? "Requires taking a bridge day off"
                    : "No extra days off needed!"
                }
              </div>

              <div class="lw-days-visual">
                ${days
                  .map((day) => {
                    const isWeekend =
                      day.getDay() === 5 ||
                      day.getDay() === 6 ||
                      day.getDay() === 0;

                    return `
                      <div class="lw-day ${isWeekend ? "weekend" : ""}">
                        <span class="name">${day
                          .toLocaleDateString("en-US", {
                            weekday: "short",
                          })
                          .toUpperCase()}</span>
                        <span class="num">${day.getDate()}</span>
                      </div>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;

  
  const viewLwSelection = document.getElementById("viewLwSelection");
  viewLwSelection.innerHTML=`
  <div class="current-selection-badge">
                  <img
                    src="${flagUrl}"
                    alt="${country}"
                    class="selection-flag"
                  />
                  <span>${country}</span>
                  <span class="selection-year">${year}</span>
                </div>
  
  `
  viewLwSelection.classList.remove("view-header-selection")
}

async function initCurrencyConverter() {
  const amountInput = document.getElementById("currency-amount");
  const fromSelect = document.getElementById("currency-from");
  const toSelect = document.getElementById("currency-to");
  const convertBtn = document.getElementById("convert-btn");
  const swapBtn = document.getElementById("swap-currencies-btn");
  const resultBox = document.getElementById("currency-result");
  const popularGrid = document.getElementById("popular-currencies");

  let rates = {};
  let lastUpdated = "";

  async function fetchRates(base = "USD") {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
    const data = await res.json();
    rates = data.rates;
    lastUpdated = new Date(data.time_last_update_utc).toDateString();
  }

  function convert() {
    const amount = Number(amountInput.value);
    const from = fromSelect.value;
    const to = toSelect.value;

    if (!rates[to]) return;

    const converted = (amount * rates[to]).toFixed(2);

    resultBox.innerHTML = `
      <div class="conversion-display">
        <div class="conversion-from">
          <span class="amount">${amount.toFixed(2)}</span>
          <span class="currency-code">${from}</span>
        </div>
        <div class="conversion-equals">
          <i class="fa-solid fa-equals"></i>
        </div>
        <div class="conversion-to">
          <span class="amount">${Number(converted).toLocaleString()}</span>
          <span class="currency-code">${to}</span>
        </div>
      </div>
      <div class="exchange-rate-info">
        <p>1 ${from} = ${rates[to].toFixed(4)} ${to}</p>
        <small>Last updated: ${lastUpdated}</small>
      </div>
    `;
  }

  function renderPopularCurrencies(base = "USD") {
    const popular = ["EUR", "GBP", "EGP", "AED", "SAR", "JPY", "CAD", "INR"];

    popularGrid.innerHTML = popular
      .map(
        (code) => `
        <div class="popular-currency-card">
          <img src="https://flagcdn.com/w40/${code
            .slice(0, 2)
            .toLowerCase()}.png" class="flag" />
          <div class="info">
            <div class="code">${code}</div>
            <div class="name">${code}</div>
          </div>
          <div class="rate">${rates[code]?.toFixed(4) ?? "-"}</div>
        </div>
      `,
      )
      .join("");
  }

  swapBtn.addEventListener("click", async () => {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;

    await fetchRates(fromSelect.value);
    convert();
    renderPopularCurrencies(fromSelect.value);
  });

  convertBtn.addEventListener("click", async () => {
    await fetchRates(fromSelect.value);
    convert();
    renderPopularCurrencies(fromSelect.value);
  });

  // Initial load
  await fetchRates(fromSelect.value);
  convert();
  renderPopularCurrencies(fromSelect.value);
}
initCurrencyConverter();

async function renderSunTimes(countryCode, country, city) {
  const sunTimesContent = document.getElementById("sun-times-content");

  const countryDetails = await Ob.getCountryDetails(countryCode);
  const [lat, lon] = countryDetails.latlng;
  const flagUrl = Ob.getCountryFlagUrl(countryCode);

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunrise,sunset&timezone=auto`;
  const res = await fetch(url);
  const data = await res.json();

  const sunrise = new Date(data.daily.sunrise[0]);
  const sunset = new Date(data.daily.sunset[0]);

  const dawn = new Date(sunrise.getTime() - 30 * 60000);
  const dusk = new Date(sunset.getTime() + 30 * 60000);
  const solarNoon = new Date((sunrise.getTime() + sunset.getTime()) / 2);

  const dayLengthMs = sunset - sunrise;
  const daylightHours = Math.floor(dayLengthMs / 3600000);
  const daylightMinutes = Math.floor((dayLengthMs % 3600000) / 60000);

  const darknessMs = 24 * 3600000 - dayLengthMs;
  const darkHours = Math.floor(darknessMs / 3600000);
  const darkMinutes = Math.floor((darknessMs % 3600000) / 60000);

  const daylightPercent = ((dayLengthMs / (24 * 3600000)) * 100).toFixed(1);

  const formatTime = (date) =>
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const fullDate = sunrise.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const dayName = sunrise.toLocaleDateString("en-US", {
    weekday: "long",
  });

  sunTimesContent.innerHTML = `
    <div class="sun-main-card">
      <div class="sun-main-header">
        <div class="sun-location">
          <h2><i class="fa-solid fa-location-dot"></i> ${city}</h2>
          <p>Sun times for your selected location</p>
        </div>
        <div class="sun-date-display">
          <div class="date">${fullDate}</div>
          <div class="day">${dayName}</div>
        </div>
      </div>

      <div class="sun-times-grid">
        <div class="sun-time-card dawn">
          <div class="icon"><i class="fa-solid fa-moon"></i></div>
          <div class="label">Dawn</div>
          <div class="time">${formatTime(dawn)}</div>
          <div class="sub-label">Civil Twilight</div>
        </div>

        <div class="sun-time-card sunrise">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Sunrise</div>
          <div class="time">${formatTime(sunrise)}</div>
          <div class="sub-label">Golden Hour Start</div>
        </div>

        <div class="sun-time-card noon">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Solar Noon</div>
          <div class="time">${formatTime(solarNoon)}</div>
          <div class="sub-label">Sun at Highest</div>
        </div>

        <div class="sun-time-card sunset">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Sunset</div>
          <div class="time">${formatTime(sunset)}</div>
          <div class="sub-label">Golden Hour End</div>
        </div>

        <div class="sun-time-card dusk">
          <div class="icon"><i class="fa-solid fa-moon"></i></div>
          <div class="label">Dusk</div>
          <div class="time">${formatTime(dusk)}</div>
          <div class="sub-label">Civil Twilight</div>
        </div>

        <div class="sun-time-card daylight">
          <div class="icon"><i class="fa-solid fa-hourglass-half"></i></div>
          <div class="label">Day Length</div>
          <div class="time">${daylightHours}h ${daylightMinutes}m</div>
          <div class="sub-label">Total Daylight</div>
        </div>
      </div>
    </div>

    <div class="day-length-card">
      <h3><i class="fa-solid fa-chart-pie"></i> Daylight Distribution</h3>

      <div class="day-progress">
        <div class="day-progress-bar">
          <div class="day-progress-fill" style="width:${daylightPercent}%"></div>
        </div>
      </div>

      <div class="day-length-stats">
        <div class="day-stat">
          <div class="value">${daylightHours}h ${daylightMinutes}m</div>
          <div class="label">Daylight</div>
        </div>
        <div class="day-stat">
          <div class="value">${daylightPercent}%</div>
          <div class="label">of 24 Hours</div>
        </div>
        <div class="day-stat">
          <div class="value">${darkHours}h ${darkMinutes}m</div>
          <div class="label">Darkness</div>
        </div>
      </div>
    </div>
  `;
}

function resetSelectOption() {
  globalCities.selectedIndex = 0;
  globalCountry.selectedIndex = 0;
  globalCities.innerHTML = `<option value=''>Select city</option>`;
  document.getElementById("selected-destination").classList.add("hidden");
  showNoCountryMessage();
  Swal.fire({
    toast: true,
    position: "bottom-end",
    icon: "warning",
    title: "Selection cleared",
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true,
  });
}
document
  .getElementById("clear-selection-btn")
  .addEventListener("click", resetSelectOption);

if (!globalCountry.value) {
  showNoCountryMessage();
}

function showTemporaryLoading(duration = 1000) {
  const overlay = document.getElementById("loading-overlay");
  overlay.classList.remove("hidden");

  setTimeout(() => {
    overlay.classList.add("hidden");
  }, duration);
}

// !============================

// save plan
function savePlan(plan) {
  if (!savedPlans[plan.type]) return;

  const exists = savedPlans[plan.type].some(
    (p) => p.title === plan.title && p.date === plan.date,
  );

  if (exists) {
    showToast("Saved to My Plans ❤️");
    return;
  }

  savedPlans[plan.type].push(plan);
  localStorage.setItem("savedPlans", JSON.stringify(savedPlans));

  updatePlansCount();
  updateFilterCounts();
  renderPlans(getActiveFilter());

  showToast("Saved to My Plans ❤️");
}

//  delete plan
function deletePlan(type, index) {
  savedPlans[type].splice(index, 1);
  localStorage.setItem("savedPlans", JSON.stringify(savedPlans));

  updatePlansCount();
  updateFilterCounts();
  renderPlans(getActiveFilter());
}

//   render plan
function renderPlans(filter = "all") {
  myPlansContent.innerHTML = "";

  const emptyState = document.createElement("div");
  emptyState.className = "empty-state";

  let hasItems = false;

  Object.keys(savedPlans).forEach((type) => {
    if (filter !== "all" && filter !== type) return;

    savedPlans[type].forEach((plan, index) => {
      hasItems = true;

      const card = document.createElement("div");
      card.className = "plan-card";

      card.innerHTML = `
        <div class="plan-card-type ${type}">
          ${
            type === "holiday"
              ? "HOLIDAY"
              : type === "event"
                ? "EVENT"
                : "LONG WEEKEND"
          }
        </div>

        <div class="plan-card-content">
          <h4>${plan.title}</h4>

          <div class="plan-card-details">
            <div><i class="fa-solid fa-calendar"></i> ${plan.date}</div>
            <div><i class="fa-solid fa-circle-info"></i> ${plan.info}</div>
          </div>

          <button class="btn-delete-plan text-danger mx-auto p-1 w-100 rounded" data-type="${type}" data-index="${index}">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
        </div>
      `;

      myPlansContent.appendChild(card);
    });
  });

  if (!hasItems) {
    emptyState.innerHTML = `
      <div class="empty-icon">
        <i class="fa-solid fa-heart-crack"></i>
      </div>
      <h3>No Saved Plans Yet</h3>
      <p>Start exploring and save holidays, events, or long weekends!</p>
    `;
    myPlansContent.appendChild(emptyState);
  }
}


function getActiveFilter() {
  return document.querySelector(".plan-filter.active")?.dataset.filter || "all";
}

planFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    planFilters.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderPlans(btn.dataset.filter);
  });
});


function updatePlansCount() {
  const total =
    savedPlans.holiday.length +
    savedPlans.event.length +
    savedPlans.longweekend.length;

  plansBadge.textContent = total;
  document.getElementById("stat-saved").innerHTML = total;
  plansBadge.classList.toggle("hidden", total === 0);
}

function updateFilterCounts() {
  document.getElementById("filter-holiday-count").textContent =
    savedPlans.holiday.length;

  document.getElementById("filter-event-count").textContent =
    savedPlans.event.length;

  document.getElementById("filter-lw-count").textContent =
    savedPlans.longweekend.length;

  document.getElementById("filter-all-count").textContent =
    savedPlans.holiday.length +
    savedPlans.event.length +
    savedPlans.longweekend.length;
}


document.addEventListener("click", function (e) {
  
  if (
    e.target.closest(".holiday-action-btn") &&
    e.target.closest(".holiday-card")
  ) {
    const card = e.target.closest(".holiday-card");

    savePlan({
      type: "holiday",
      title: card.querySelector("h3")?.innerText.trim(),
      date: card.querySelector(".holiday-date-box")?.innerText.trim(),
      info: card.querySelector(".holiday-name")?.innerText.trim(),
    });
  }

 
  if (e.target.closest(".event-card-save") && e.target.closest(".event-card")) {
    const card = e.target.closest(".event-card");
    console.log("Hello");

    savePlan({
      type: "event",
      title: card.querySelector("h3")?.innerText.trim(),
      date: card
        .querySelector(".event-card-info div:first-child")
        ?.innerText.trim(),
      info: card
        .querySelector(".event-card-info div:last-child")
        ?.innerText.trim(),
    });
  }

  
  if (e.target.closest(".holiday-action-btn") && e.target.closest(".lw-card")) {
    const card = e.target.closest(".lw-card");

    savePlan({
      type: "longweekend",
      title: card.querySelector("h3")?.innerText.trim(),
      date: card.querySelector(".lw-dates")?.innerText.trim(),
      info: card.querySelector(".lw-info-box")?.innerText.trim(),
    });
  }


  if (e.target.closest(".btn-delete-plan")) {
    const btn = e.target.closest(".btn-delete-plan");
    deletePlan(btn.dataset.type, btn.dataset.index);
  }
});


clearAllBtn?.addEventListener("click", () => {
  savedPlans = { holiday: [], event: [], longweekend: [] };
  localStorage.removeItem("savedPlans");

  updatePlansCount();
  updateFilterCounts();
  renderPlans("all");
});

function showToast(msg) {
  const toast = document.createElement("div");
  toast.textContent = msg;
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #111;
    color: #fff;
    padding: 12px 18px;
    border-radius: 8px;
    font-size: 14px;
    z-index: 9999;
  `;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2000);
}

updatePlansCount();
updateFilterCounts();
renderPlans("all");

// !========================================================================================================
