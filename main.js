const searchBtn = document.getElementById("searchBtn");
const randomBtn = document.getElementById("randomBtn");
const result = document.getElementById("result");

const contactForm = document.getElementById("contactForm");
const message = document.getElementById("message");

// PAGE SWITCHING
function showSection(sectionId) {
    const pages = document.querySelectorAll(".page");
    pages.forEach(page => page.style.display = "none");
    document.getElementById(sectionId).style.display = "block";

    // Clear results when leaving home page
    if (sectionId !== "home") {
        result.innerHTML = "";
    }
}

// SEARCH RECIPES
searchBtn.addEventListener("click", () => {
    const query = document.getElementById("searchInput").value.trim();

    // Clear previous results
    result.innerHTML = "";

    // STOP fetching if input is empty
    if (!query) {
        result.innerHTML = "<p>Please type a recipe name to search.</p>";
        return;
    }

    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`)
        .then(res => res.json())
        .then(data => {
            if (data.meals) {
                displayMeals(data.meals);
            } else {
                result.innerHTML = `<p>No recipes found for "${query}"</p>`;
            }
        })
        .catch(() => {
            result.innerHTML = "<p>Error fetching recipes. Try again later.</p>";
        });
});

// RANDOM RECIPE BUTTON
randomBtn.addEventListener("click", () => {
    result.innerHTML = ""; // clear old results

    fetch("https://www.themealdb.com/api/json/v1/1/random.php")
        .then(res => res.json())
        .then(data => {
            if (data.meals) {
                displayMeals(data.meals);
            } else {
                result.innerHTML = "<p>Could not fetch a random recipe. Try again.</p>";
            }
        })
        .catch(() => {
            result.innerHTML = "<p>Error fetching random recipe. Try again later.</p>";
        });
});

// DISPLAY MEALS
function displayMeals(meals) {
    result.innerHTML = ""; // clear before displaying

    meals.forEach(meal => {
        const mealDiv = document.createElement("div");
        mealDiv.classList.add("meal-card");

        mealDiv.innerHTML = `
            <h3>${meal.strMeal}</h3>
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <p><strong>Category:</strong> ${meal.strCategory}</p>
            <p><strong>Area:</strong> ${meal.strArea}</p>
            <p>${meal.strInstructions}</p>
        `;

        result.appendChild(mealDiv);
    });
}

// CONTACT FORM
contactForm.addEventListener("submit", function(e) {
    e.preventDefault();
    message.innerText = "Message sent successfully!";
    contactForm.reset();
});

// OPTIONAL: Load one random recipe on page load
window.addEventListener("load", () => {
    randomBtn.click();
});
// ================= LOGIN SYSTEM =================

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const logoutBtn = document.getElementById("logoutBtn");

// Check login state on load
window.addEventListener("load", () => {
    const loggedIn = localStorage.getItem("loggedIn");

    if (!loggedIn) {
        showSection("login");
    } else {
        logoutBtn.style.display = "block";
    }
});

// LOGIN (accept ANY username & password)
loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value.trim();

    if (user && pass) {
        // save login info
        localStorage.setItem("loggedIn", true);
        localStorage.setItem("username", user);

        loginMessage.style.color = "green";
        loginMessage.innerText = `Welcome, ${user}! Login successful.`;

        logoutBtn.style.display = "block";

        setTimeout(() => {
            showSection("home");
        }, 800);
    }
});

// LOGOUT
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("username");

    logoutBtn.style.display = "none";
    showSection("login");
});
