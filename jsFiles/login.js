// Get elements
const staffRadio = document.getElementById('staff');
const userRadio = document.getElementById('user');
const dynamicField = document.getElementById('dynamicField');

// Function to update the form based on the selected role
function updateFormFields() {
    // Clear previous dynamic fields
    dynamicField.innerHTML = '';
    
    if (staffRadio.checked) {
        // If "Staff" is selected, show staff-specific fields
        dynamicField.innerHTML = `
            <label for="staffID" class="form-label">Enter Your email:</label>
            <input type="email" id="staffID" class="form-input" name="staffID" placeholder="email ID">
            <label for="pass" class="form-label">Enter your Password:</label>
            <input type="password" id="pass" class="form-input" name="pass" placeholder="password"></input>
            <button type="submit" class="submit-btn">Submit</button>
        `;
    } else if (userRadio.checked) {
        // If "Customer" is selected, show customer-specific fields
        dynamicField.innerHTML = `
            <label for="kNo" class="form-label">Enter your K-number:</label>
            <input type="text" id="kNo" class="form-input" name="kNo" placeholder="K-number">
            <label for="pass" class="form-label">Enter your Password:</label>
            <input type="password" id="pass" class="form-input" name="pass" placeholder="password"></input>
            <button type="submit" class="submit-btn">Submit</button>
        `;
    }
}

// Listen for radio button changes
staffRadio.addEventListener('change', updateFormFields);
userRadio.addEventListener('change', updateFormFields);

// Trigger form update when the page loads, if a radio is already checked
window.addEventListener('load', updateFormFields);
