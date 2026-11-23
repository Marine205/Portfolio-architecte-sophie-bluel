// ajout d'un listener sur le bouton submit du formulaire login//
function ajoutListenerSeConnecter() {
  const loginForm = document.querySelector(".login-form");
  loginForm.addEventListener("submit", async function (event) {
    // Désactivation du comportement par défaut du navigateur
    event.preventDefault();
    //récupérer les données présentes dans le formulaire, utilisation de cette fonction par les valeurs des champs possèdent les attributs name//
    const data = new FormData(event.target);

    //création de l'objet avec les valeurs des balises html pour le login //
    const login = {
      email: data.get("email"),
      password: data.get("password"),
    };
    //Création de la charge utile, transformation de l'email+password en JSON //
    const chargeUtile = JSON.stringify(login);

    //création message d'erreur//
    const errorMessage = document.getElementById("errorMessage");

    // On efface le précédent message d'erreur
    errorMessage.textContent = "";

    // on essaye d'exécuter le code//
    try {
      //fonction fetch pour l'envoi de la requête au backend//
      const response = await fetch("http://localhost:5678/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: chargeUtile,
      });

      if (response.ok) {
        const result = await response.json();
        //stockage du token dans le local storage, disponible pour le navigateur//
        window.localStorage.setItem("token", result.token);
        //ouverture de la page d'accueil//
        window.location.href = "./index.html";
      } else {
        //Afficher message d'erreur email/mdp//
        errorMessage.textContent = "Email ou mot de passe incorrect.";
        return;
      }
    } catch (error) {
      //Message lors d'une erreur technique//
      errorMessage.textContent = "Impossible d'ouvrir la page, veuillez Réessayer plus tard.";

      //Affiche le message en console//
      console.error("Erreur :", error);
    }
  });
}
ajoutListenerSeConnecter();
