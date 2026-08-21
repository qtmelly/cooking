let inputsearch = document.getElementById("recette");

const image = document.querySelector("#mealImg");
const title = document.querySelector("#mealTitle");
const category = document.querySelector("#mealCategory");
const area = document.querySelector("#mealArea");
const ingredientsList = document.querySelector("#ingredientsList");
const instruction = document.querySelector("#instructions");
const youtubeLink = document.querySelector("#youtubeLink");
const olInstructions = document.querySelector(".ol-instruction");

const ApiUrl = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

async function searchApi(url, libele) {
  try {
    const response = await fetch(url + libele);

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.log(error);
  }
}

if (inputsearch) {
  let button = document.getElementById("submit");

  button.addEventListener("click", async (e) => {
    e.preventDefault();

    let valeur = inputsearch.value.trim();
    let data = await searchApi(ApiUrl, valeur);

    if (
      data.meals &&
      data.meals[0].strMeal.toLowerCase() === valeur.toLowerCase()
    ) {
      window.location.href = "/pages/resultats.html?s=" + valeur;
    } else {
      window.location.href = "/pages/non-trouve.html";
    }
  });
}

function getSearchParam() {
  const params = new URLSearchParams(window.location.search);
  return params.get("s");
}

async function change_element() {
  const valeur = getSearchParam();

  if (!valeur) {
    window.location.href = "/pages/non-trouve.html";
    return;
  }

  const data = await searchApi(ApiUrl, valeur);

  if (!data.meals) {
    window.location.href = "/pages/non-trouve.html";
    return;
  }

  const meal = data.meals[0];

  image.src = meal.strMealThumb;
  title.textContent = meal.strMeal;
  category.textContent = meal.strCategory;
  area.textContent = meal.strArea;

  for (let i = 1; i <= 20; i++) {
    const strIngredient = meal[`strIngredient${i}`];
    const strMeasure = meal[`strMeasure${i}`];

    if (strIngredient) {
      const li = document.createElement("li");

      const spanIngredient = document.createElement("span");
      spanIngredient.textContent = strIngredient;

      const spanMeasure = document.createElement("span");
      spanMeasure.textContent = strMeasure;

      li.appendChild(spanIngredient);
      li.appendChild(spanMeasure);
      ingredientsList.appendChild(li);
    }
  }

  olInstructions.innerHTML = "";
  const etapes = meal.strInstructions
    .split(/\r?\n/)
    .filter((etape) => etape.trim() !== "" && !/^\d+$/.test(etape.trim()));

  etapes.forEach((etape) => {
    const li = document.createElement("li");
    li.textContent = etape.trim();
    olInstructions.appendChild(li);
  });
youtubeLink.href = meal.strYoutube;
const sansHttps = meal.strYoutube.replace(/^https:\/\//, "");
const [avantPoint, apresPoint] = sansHttps.split("?");
youtubeLink.innerHTML = `https://<br>${avantPoint}?<br>${apresPoint}`;
}

// À appeler au chargement de la page résultats
if (window.location.pathname.includes("resultats.html")) {
  change_element();
}
