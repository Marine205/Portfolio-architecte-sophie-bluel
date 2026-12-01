let modal = null;

//récupération de la modale//
const openModal = function (e) {
  console.log("test");

  e.preventDefault();

  const target = document.querySelector(e.target.getAttribute(`href`));
  //afficher la boîte modale//
  target.style.display = null;
  //suppression de l'élément pour le remttre en "visible"//
  target.removeAttribute("aria-hidden");
  target.setAttribute("aria-modal", true);
  modal = target;

  modal.addEventListener(`click`, closeModal);
  modal.querySelector(`.js-close-modal`).addEventListener(`click`, closeModal);
  modal.querySelector(`.js-stop-modal`).addEventListener(`click`, stopPropagation);
};

const closeModal = function (e) {
  if (modal === null) return;
  e.preventDefault();
  modal.style.display = "none";
  //suppression de l'élément pour le remttre en "visible"//
  modal.setAttribute(`aria-hidden`, true);
  //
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
    //image//
    const imageElement = document.createElement("img");
    imageElement.src = project.imageUrl;
    //icone poubelle//
    const deleteImage = document.createElement("img");
    deleteImage.src = "./assets/icons/bin.png";
    deleteImage.classList.add("delete-icon");

    figureElement.appendChild(imageElement);
    figureElement.appendChild(deleteImage);

    divModalGallery.appendChild(figureElement);
  });
}
// Premier affichage de la modale//
generateModalProjects(projects);
