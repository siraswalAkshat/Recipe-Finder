const API_BASE = "https://www.themealdb.com/api/json/v1/1";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const recipeGrid = document.getElementById("recipeGrid");
const trendingGrid = document.getElementById("trendingGrid");
const modal = document.getElementById("recipeModal");
const modalClose = document.getElementById("modalClose");
const modalContent = document.getElementById("modalContent");

async function loadTrending() {
  try {
    trendingGrid.innerHTML = "<p>Loading trending recipes...</p>";

   
    const res = await fetch(`${API_BASE}/filter.php?a=Indian`);
    const data = await res.json();

    displayRecipes(data.meals.slice(0, 6), trendingGrid); 
  } catch (err) {
    trendingGrid.innerHTML = "<p>Failed to load trending recipes.</p>";
    console.error(err);
  }
}

async function searchRecipes(query) {
  if (!query) {
    recipeGrid.innerHTML = "<p>Please enter a recipe name!</p>";
    return;
  }

  recipeGrid.innerHTML = "<p>Searching recipes...</p>";

  try {
    const res = await fetch(`${API_BASE}/search.php?s=${query}`);
    const data = await res.json();

    displayRecipes(data.meals, recipeGrid);
  } catch (err) {
    recipeGrid.innerHTML = "<p>Failed to fetch recipes.</p>";
    console.error(err);
  }
}

function displayRecipes(recipes, container) {
  if (!recipes) {
    container.innerHTML = "<p>No recipes found.</p>";
    return;
  }

  container.innerHTML = recipes
    .map(
      (r) => `
    <div class="recipe-card">
      <img src="${r.strMealThumb}" alt="${r.strMeal}">
      <div class="card-info">
        <h3>${r.strMeal}</h3>
        <button onclick="viewRecipe(${r.idMeal})">View Recipe</button>
      </div>
    </div>`
    )
    .join("");
}

async function viewRecipe(id) {
  try {
    modal.classList.remove("hidden");
    modalContent.innerHTML = "<p>Loading recipe details...</p>";

    const res = await fetch(`${API_BASE}/lookup.php?i=${id}`);
    const data = await res.json();
    const meal = data.meals[0];

 
    let ingredients = "";
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ing && ing.trim() !== "") {
        ingredients += `<li>${ing} - ${measure}</li>`;
      }
    }

    modalContent.innerHTML = `
      <h2>${meal.strMeal}</h2>
      <img src="${meal.strMealThumb}" style="width:100%;border-radius:10px;margin:10px 0;">
      <h3>Ingredients:</h3>
      <ul>${ingredients}</ul>
      <h3>Instructions:</h3>
      <p>${meal.strInstructions}</p>
    `;
  } catch (err) {
    modalContent.innerHTML = "<p>Unable to load recipe details.</p>";
    console.error(err);
  }
}

searchBtn.addEventListener("click", async () => {
  await searchRecipes(searchInput.value.trim());
  document.getElementById("recipes").scrollIntoView({ behavior: "smooth" });
});

modalClose.addEventListener("click", () => modal.classList.add("hidden"));
window.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-backdrop")) modal.classList.add("hidden");
});

loadTrending();
