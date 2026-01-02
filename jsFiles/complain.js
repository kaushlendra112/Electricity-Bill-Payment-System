// Get elements for bill modal
const complain = document.getElementById('complain');
const complainModel = document.getElementById('complainModel');
const closeComplainModel = document.getElementById('closeComplainModel');

// Show bill modal on click
complain.addEventListener('click', function (event) {
    event.preventDefault();
    complainModel.style.display = 'flex'; // Show bill modal
});

// Close bill modal when clicking the close button
closeComplainModel.addEventListener('click', function () {
    complainModel.style.display = 'none';
});

// Close modal when clicking outside content
window.addEventListener('click', function (event) {
    if (event.target == complainModel) {
        complainModel.style.display = 'none';
    }
});

// Submit form
document.getElementById("complaintForm").addEventListener("submit", function(event) {
    event.preventDefault();
    
    const complaint_type = document.getElementById("complaintType").value;
    const description = document.getElementById("complaints").value;

    fetch("http://localhost:3000/submitComplaint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaint_type, description })
    })
    .then(response => response.text())
    .then(data => {
        alert(data); // Show success message
        complainModel.style.display = 'none'; 
    })
    .catch(error => {
        console.error("Error:", error);
    });
});