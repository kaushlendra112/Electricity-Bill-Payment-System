// JavaScript for handling login authentication
document.querySelector("#login_form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const loginType = document.querySelector('input[name="role"]:checked').value; // Get type: 'user' or 'staff'
    let k_number;
    if (loginType === "user") {
        k_number = document.getElementById("kNo").value;
    }
    let email;
    if (loginType === "staff") {
        email = document.getElementById("staffID").value;
    }
    const password = document.getElementById("pass").value;

    // Set up data based on login type
    let loginData = {};
    if (loginType === "user") {
        loginData = { k_number, password };
    } 
    else if (loginType === "staff") {
        loginData = { email, password };
    }
    console.log(loginData);

    // Call the server to verify login credentials
    try {
        const response = await fetch(`http://localhost:3000/api/login/${loginType}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(loginData)
        });

        const result = await response.json();
        console.log(result);

        if (result.success) {
            // Redirect to home page if authenticated
            if (loginType === 'user') {
                window.location.href = "home.html";
            }else if(loginType === "staff"){
                window.location.href === 'index1.html';
            }
            sessionStorage.setItem('k_number', k_number);
        } else {
            // Show popup if not authenticated
            alert("Unauthorized person or given details are incorrect");
        }
    } catch (error) {
        console.error("Error during login:", error);
        alert("An error occurred. Please try again.");
    }
});