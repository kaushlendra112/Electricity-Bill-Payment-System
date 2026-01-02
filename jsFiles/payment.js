// Get elements for bill modal
const bill = document.getElementById('billPayment');
const billModel = document.getElementById('billModel'); // Corrected here
const closebillModel = document.getElementById('closebillModel');

// Show bill modal on click
bill.addEventListener('click', function (event) {
    event.preventDefault();
    billModel.style.display = 'flex'; // Show bill modal
});

// Close bill modal when clicking the close button
closebillModel.addEventListener('click', function () {
    billModel.style.display = 'none';
});

// Close modal when clicking outside content
window.addEventListener('click', function (event) {
    if (event.target == billModel) {
        billModel.style.display = 'none';
    }
});

