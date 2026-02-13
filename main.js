const searchAPIURL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const randomAPIURL = "https://www.themealdb.com/api/json/v1/1/random.php";
const lookupAPIURL = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const resultsGrid = document.getElementById('results-grid');
const messageArea = document.getElementById('message-area');
const model = document.getElementById('recipe-modal');
const modelContent = document.getElementById('recipe-details-content');
const modelCloseBtn = document.getElementById('model-close-btn');

// --- Helper Functions ---
function showMessage(message, isError = false, isLoading = false) {
    messageArea.textContent = message;
    messageArea.className = "message"; // reset
    if (isError) messageArea.classList.add("error");
    if (isLoading) messageArea.classList.add("loading");
}

function clearMessage() {
    messageArea.textContent = "";
    messageArea.className = "message";
}

function showModel() {
    model.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeModel() {
    model.classList.add('hidden');
    document.body.style.overflow = '';
}

// --- Fetch & Display Logic ---
async function searchRecipes(query) {
    showMessage(`Searching for "${query}"...`, false, true);
    resultsGrid.innerHTML = "";

    try {
        const response = await fetch(searchAPIURL + query);
        const data = await response.json();
        clearMessage();

        if (data.meals) {
            displayRecipes(data.meals);
        } else {
            showMessage(`No recipes found for "${query}"`, true);
        }
    } catch (err) {
        showMessage("Something went wrong. Please try again.", true);
    }
}

async function getRandomRecipe() {
    showMessage("Fetching a random recipe...", false, true);
    resultsGrid.innerHTML = "";
    try {
        const response = await fetch(randomAPIURL);
        const data = await response.json();
        clearMessage();
        displayRecipes(data.meals);
    } catch (err) {
        showMessage("Failed to fetch random recipe.", true);
    }
}

function displayRecipes(recipes) {
    recipes.forEach(recipe => {
        const recipeDiv = document.createElement('div');
        recipeDiv.classList.add('recipe-item');
        recipeDiv.dataset.id = recipe.idMeal;
        recipeDiv.innerHTML = `
            <img src="${recipe.strMealThumb}" alt="${recipe.strMeal}" loading="lazy">
            <h3>${recipe.strMeal}</h3>
        `;
        resultsGrid.appendChild(recipeDiv);
    });
}

async function getRecipeDetails(id) {
    showModel();
    modelContent.innerHTML = `<p class="message loading">Loading details...</p>`;
    
    try {
        const response = await fetch(lookupAPIURL + id);
        const data = await response.json();
        if (data.meals) {
            displayRecipeDetails(data.meals[0]);
        }
    } catch (err) {
        modelContent.innerHTML = `<p class="message error">Failed to load details.</p>`;
    }
}

function displayRecipeDetails(recipe) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = recipe[`strIngredient${i}`];
        const measure = recipe[`strMeasure${i}`];
        if (ingredient && ingredient.trim()) {
            ingredients.push(`<li>${measure ? measure : ''} ${ingredient}</li>`);
        } else break;
    }

    modelContent.innerHTML = `
        <h2>${recipe.strMeal}</h2>
        <img src="${recipe.strMealThumb}" alt="${recipe.strMeal}">
        <h3>Category: ${recipe.strCategory}</h3>
        <h3>Area: ${recipe.strArea}</h3>
        <h3>Ingredients</h3>
        <ul>${ingredients.join('')}</ul>
        <h3>Instructions</h3>
        <p>${recipe.strInstructions.replace(/\r\n/g, '<br>')}</p>
        ${recipe.strYoutube ? `<h3>Video Recipe</h3><div class="video-wrapper"><a href="${recipe.strYoutube}" target="_blank">Watch on YouTube</a></div>` : ''}
        ${recipe.strSource ? `<div class="source-wrapper"><a href="${recipe.strSource}" target="_blank">View Original Source</a></div>` : ''}
    `;
}

// --- Event Listeners ---
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) searchRecipes(query);
});

document.getElementById('random-button').addEventListener('click', getRandomRecipe);

resultsGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.recipe-item');
    if (card) getRecipeDetails(card.dataset.id);
});

modelCloseBtn.addEventListener('click', closeModel);
model.addEventListener('click', (e) => { if (e.target === model) closeModel(); });
