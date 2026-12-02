let modal = null;
let previousFocus = null;

//récupération de la modale//
const openModal = function (e) {
  console.log("test");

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

// Fonction qui génère les projets dans la galerie //
function generateModalProjects(projects) {
  // Rattachement de nos balises au DOM //
  const divModalGallery = document.querySelector(".gallery-view");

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
  const token = localStorage.getItem("token");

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
    figureElement.remove();

    //recherche du projet dans la galerie principale//
    const galleryFigure = document.querySelector(`.gallery figure[data-id="${id}"]`);
    //suppression du projet dans la galerie principale//
    galleryFigure?.remove();

    console.log("projet supprimé");
  } catch (error) {
    console.error("Erreur :", error);
  }
}

deleteProject();
