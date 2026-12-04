import { generateProjects } from "./script.js";

let modal = null;
let previousFocus = null;

//récupération de la modale//
const openModal = function (e) {
  e.preventDefault();
  //récupérer la modale//
  const target = document.querySelector(e.currentTarget.getAttribute(`href`));
  //mémorise l'élément qui possède le focus//
  previousFocus = document.activeElement;
  //afficher la boîte modale//
  target.style.display = null;
  //suppression de l'élément pour le remttre en "visible"//
  target.removeAttribute("aria-hidden");
  target.setAttribute("aria-modal", true);
  modal = target;
  //ajout du listener pour fermer la modale//
  modal.addEventListener(`click`, closeModal);
  //ajout lsitener sur les boutons fermer//
  modal.querySelectorAll(`.js-close-modal`).forEach((button) => {
    button.addEventListener(`click`, closeModal);
  });
  //empêcher la fermeture quand on clique dans les fenêtres//
  modal.querySelectorAll(`.js-stop-modal`).forEach((wrapper) => {
    wrapper.addEventListener(`click`, stopPropagation);
  });
};

const closeModal = function (e) {
  if (modal === null) return;
  e.preventDefault();
  //retire le focus de la modale//
  modal.blur();
  //ferme la modal//
  modal.style.display = "none";
  //réinitialisation de la vue sur la galerie//
  modal.dataset.currentPage = "list";

  //suppression de l'élément pour le remttre en "invisible"//
  modal.setAttribute(`aria-hidden`, true);
  modal.removeAttribute(`aria-modal`);

  modal = null;
};

//empêcher la propagation du stop à l'intérieur de la modale//
const stopPropagation = function (e) {
  e.stopPropagation();
};
//récupérer mes éléments js.modal et ajouter un listener pour l'évènement//
document.querySelectorAll(`.js-modal`).forEach((a) => {
  a.addEventListener(`click`, openModal);
});

window.addEventListener(`keydown`, function (e) {
  if (e.key === "Escape" || e.key === "Esc") {
    closeModal(e);
  }
});

//PROJETS//
// Récupération des éléments depuis le fichier JSON //
const reponse = await fetch("http://localhost:5678/api/works");
const projects = await reponse.json();
const divModalGallery = document.querySelector(".gallery-view");

// Fonction qui génère les projets dans la galerie //
function generateModalProjects(projects) {
  // On vide la galerie avant de la régénérer
  divModalGallery.innerHTML = "";

  //boucle pour récupérér les projets et les afficher dans la galerie //
  //forEach une méthode pour des objets tableaux Array//
  projects.forEach((project) => {
    const figureElement = document.createElement("figure");
    figureElement.setAttribute("data-category", project.categoryId);
    figureElement.dataset.id = project.id;

    //image//
    const imageElement = document.createElement("img");
    imageElement.src = project.imageUrl;
    imageElement.dataset.id = project.id;

    //icone poubelle//
    const deleteImage = document.createElement("img");
    deleteImage.src = "./assets/icons/bin.png";
    deleteImage.classList.add("delete-icon");

    //Appel de la fonction de suppression//
    deleteImage.addEventListener("click", () => {
      deleteProject(project.id, figureElement);
    });

    figureElement.appendChild(imageElement);
    figureElement.appendChild(deleteImage);

    divModalGallery.appendChild(figureElement);
  });
}
// Premier affichage de la modale//
generateModalProjects(projects);

//passer à la fenêtre du formulaire//
const AddProjectsBtn = document.querySelector("#add-projects");
//ajout du listener sur le bouton//
AddProjectsBtn.addEventListener("click", (e) => {
  e.preventDefault();
  document.querySelector("#modal1").dataset.currentPage = "form";
});

//revenir à la galerie//
const returnBtn = document.querySelector(".return-modal");
//ajout du listener sur la flèche//
returnBtn.addEventListener("click", (e) => {
  e.preventDefault();
  document.querySelector("#modal1").dataset.currentPage = "list";
});

// Fonction supprimant un projet de la modal et galerie principale//
async function deleteProject(id, figureElement) {
  try {
    //fonction fetch pour l'envoi de la requête au backend//
    const response = await fetch(`http://localhost:5678/api/works/${id}`, {
      method: "DELETE",
      //permet d'envoyer le token si l'API exige une authentification pour supprimer un projet//
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    });

    if (!response.ok) {
      throw new Error(`Erreur lors de la suppression : ${response.status}`);
    }
    //suppression dans la modale//
    divModalGallery.removeChild(figureElement);

    //recherche du projet dans la galerie principale//
    const galleryFigure = document.querySelector(`.gallery figure[data-id="${id}"]`);
    //suppression du projet dans la galerie principale//
    galleryFigure?.remove();

    console.log("projet supprimé");
  } catch (error) {
    console.error("Erreur :", error);
  }
}

//Prévisualisation de l'image sélectionnée//
function previewImage(e) {
  const input = e.target;
  const image = document.getElementById("previewImage");
  const label = document.getElementById("imageInputBtn");
  const info = document.getElementById("imageInfo");

  if (input.files && input.files[0]) {
    const reader = new FileReader();

    reader.onload = function (e) {
      image.src = e.target.result;

      //masque le label et le texte //
      label.style.display = "none";
      info.style.display = "none";
    };

    reader.readAsDataURL(input.files[0]);
  }
}
//ajout du listener pour le changement de l'image//
document.getElementById("imageInput").addEventListener("change", previewImage);

//Récupération des catégories//
async function getCategories() {
  const selectCategory = document.getElementById("category");

  try {
    //requête fetch vers l'API//
    const response = await fetch("http://localhost:5678/api/categories");

    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des catégories");
    }
    //réponse en JSON//
    const categories = await response.json();

    //actualise le input//
    selectCategory.innerHTML = '<option value=""></option>';

    //ajout des catégories dans le select//
    categories.forEach((category) => {
      const option = document.createElement("option");

      option.value = category.id;
      option.textContent = category.name;

      selectCategory.appendChild(option);
    });
  } catch (error) {
    console.error("Erreur :", error);
    selectCategory.innerHTML =
      '<option value="">Erreur lors de la récupération des catégories</option>';
  }
}
//exécution de la fonction//
getCategories();

//déclaration des variables pour la validation du formulaire//
const image = document.getElementById("imageInput");
const title = document.getElementById("title");
const category = document.getElementById("category");
const submitBtn = document.getElementById("submitBtn");

//fonction pour vérifier le formulaire//
function validateForm() {
  const imageFilled = image.files.length > 0;
  const titleFilled = title.value.trim().length > 0;
  const categoryFilled = category.value !== "";

  const isFormValid = imageFilled && titleFilled && categoryFilled;

  //activation du bouton submit si le formulaire est valide//
  submitBtn.classList.toggle("active", isFormValid);
  //activation du bouton submit si le formulaire est valide//
  submitBtn.disabled = !isFormValid;

  if (isFormValid) {
    output.textContent = "";
  } else {
    output.textContent = "Formulaire incomplet. Veuillez remplir tous les champs.";
    output.style.color = "red";
  }

  console.log({
    imageFilled,
    titleFilled,
    categoryFilled,
    isFormValid,
  });
}
//ajout listener sur les champs/
image.addEventListener("change", validateForm);
title.addEventListener("input", validateForm);
category.addEventListener("change", validateForm);

//vérif initiale//
validateForm();

//Fonction pour l'envoi d'un nouveau projet//
function addListenerNewProject() {
  //récupération du formulaire d'upload//
  const uploadForm = document.forms.namedItem("uploadForm");

  uploadForm.addEventListener("submit", async function (event) {
    // Désactivation du comportement par défaut du navigateur
    event.preventDefault();

    //output servira pour indiquer le message de téléversement réussi ou non//
    const output = document.getElementById("output");

    // Vérification du token que la personne soit bien connectée avant de permettre l'ajout d'un projet//
    const token = localStorage.getItem("token");

    if (!token) {
      output.textContent = "Vous devez être connecté pour ajouter un projet.";
      output.style.color = "red";
      return;
    }

    //Récupérer les données du formulaire via FormData//
    const formData = new FormData(uploadForm);

    // on essaye d'exécuter le code//
    try {
      //fetch pour l'envoi du projet au backend//
      const response = await fetch("http://localhost:5678/api/works", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          accept: "application/json",
        },
        body: formData,
      });
      console.log("Réponse du serveur :", response);

      if (response.ok) {
        const result = await response.json();
        console.log("Projet ajouté :", result);

        //ajout du projet//
        projects.push(result);

        //actualisation galerie principale et modale //
        generateProjects(projects);
        generateModalProjects(projects);

        // Réinitialisation du formulaire
        uploadForm.reset();

        // Restauration de l'icône initiale
        const image = document.getElementById("previewImage");
        image.src = "assets/icons/picture-svgrepo-com 1.png";

        // Réapparition du bouton et du texte
        document.getElementById("imageInputBtn").style.display = "block";
        document.getElementById("imageInfo").style.display = "block";

        //fermeture de la modale//
        closeModal(event);
      } else {
        //Afficher message d'erreur//
        output.textContent = "Chargement du projet échoué.";
        output.style.color = "red";
      }
    } catch (error) {
      //Message lors d'une erreur technique//
      output.textContent = "Impossible de charger le projet, veuillez Réessayer plus tard.";

      //Affiche le message en console//
      console.error("Erreur :", error);
    }
  });
}
addListenerNewProject();
