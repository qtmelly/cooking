let inputsearch = document.getElementById("recette");

//Va récupérer les éléments du DOM une seule fois,
//pour ne pas avoir besoin de faire querySelector a chaque fois.
const image = document.querySelector("#mealImg");
const title = document.querySelector("#mealTitle");
const category = document.querySelector("#mealCategory");
const area = document.querySelector("#mealArea");
const ingredientsList = document.querySelector("#ingredientsList");
const youtubeLink = document.querySelector("#youtubeLink");
const olInstructions = document.querySelector(".ol-instruction");

//URL de base de l'API.
const ApiUrl = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

//Appel l'API et renvoie les donnée en JSON.
//Utilisée pour la recherche (index.html), et la page résultats.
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

//Ce bloc s'éxecute que sur la page de recherche (où la #recette se trouve)
if (inputsearch) {
  let button = document.getElementById("submit");

  button.addEventListener("click", async (e) => {
    e.preventDefault(); //empêche de recharger la page.

    let valeur = inputsearch.value.trim(); //trim() enlève les espaces écrits par erreur.
    let data = await searchApi(ApiUrl, valeur);

    //On vérifie que l'API a bien trouvé le bon plat, si c'est pas le bon plat,
    //l'utilisateur est envoyé dans la page "non-trouvé".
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

//Va récuperer le paramètre "s" dans l'URL.
function getSearchParam() {
  const params = new URLSearchParams(window.location.search);
  return params.get("s");
}

//Function plus importante de la page "résultats" : va chercher le plat
//qui correspond à l'URL avec la page et toutes ses informations.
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

  //Avec l'image, le titre, la catégorie et sa zone.
  image.src = meal.strMealThumb;
  title.textContent = meal.strMeal;
  category.textContent = meal.strCategory;
  area.textContent = meal.strArea;

  //L'API va envoyer 20 ingrédients, mais on boucle dessus
  // et on créé un <li> que pour les ingrédients qui existent réellement.
  for (let i = 1; i <= 20; i++) {
    const strIngredient = meal[`strIngredient${i}`];
    const strMeasure = meal[`strMeasure${i}`];

    if (strIngredient) {
      // Création des <li>.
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

  //L'API met parfois juste "2" lignes tout seul sur une ligne, sans texte,
  // alors va rétirer les lignes vides et que contient qu'un chiffre.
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

// À appeler au chargement de la page résultats.
if (window.location.pathname.includes("resultats.html")) {
  change_element();
}
