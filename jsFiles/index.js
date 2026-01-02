// Get elements for connectionmodel
const connectionRequest = document.getElementById('connectionRequest');
const model = document.getElementById('connectionModel');
const closeConnectionModel = document.getElementById('closeConnectionModel');

// Get elements for loginmodel
const login = document.getElementById('login');
const loginModel = document.getElementById('loginModel');
const closeLoginModel = document.getElementById('closeLoginModel');

// Show connectionmodel on click
connectionRequest.addEventListener('click', function (event) {
    event.preventDefault();
   model.style.display = 'flex'; // Show connection requestmodel
});

// Show loginmodel on click
login.addEventListener('click', function (event) {
    event.preventDefault();
    loginModel.style.display = 'flex'; // Show loginmodel
});

// Close connectionmodel when clicking the close button
closeConnectionModel.addEventListener('click', function () {
   model.style.display = 'none';
});

// Close loginmodel when clicking the close button
closeLoginModel.addEventListener('click', function () {
    loginModel.style.display = 'none';
});

// Closemodel when clicking outside content
window.addEventListener('click', function (event) {
    if (event.target == model) {
       model.style.display = 'none';
    }
    if (event.target == loginModel) {
        loginModel.style.display = 'none';
    }
});

// Submit form
document.querySelector(".payment-form").addEventListener("submit", function(event) {
    event.preventDefault();
    
    // Extract form values
    const name = document.getElementById("firstName").value;
    const contact = document.getElementById("number").value;
    const email = document.getElementById("email").value;
    const state = document.getElementById("state").value;
    const district = document.getElementById("district").value;
    const address = document.getElementById("address").value;
    const pincode = document.getElementById("pin").value;

    // Make the AJAX POST request
    fetch("http://localhost:3000/submitConnectionRequest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, email, state, district, address, pincode })
    })
    .then(response => response.text())
    .then(data => {
        alert(data); // Show success message
       model.style.display = 'none'; // Closemodel on success
    })
    .catch(error => {
        console.error("You are already requested");
    });
});
