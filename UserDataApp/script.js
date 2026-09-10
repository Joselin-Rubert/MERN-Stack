const loadUsersButton = document.getElementById("loadUsersButton");
const userDetails = document.getElementById("userDetails");
const usersApiUrl = "https://jsonplaceholder.typicode.com/users";

// Fetch users when the button is clicked.
loadUsersButton.addEventListener("click", loadUsers);

async function loadUsers() {
  // Clear previous results before loading new users.
  userDetails.innerHTML = "";
  userDetails.textContent = "Loading users...";

  try {
    // fetch() returns a Promise, which is handled with async and await.
    const response = await fetch(usersApiUrl);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    // Convert the response body from JSON into JavaScript data.
    const users = await response.json();

    // Create and display one section for every user returned by the API.
    userDetails.innerHTML = "";
    users.forEach((user) => {
      const userElement = document.createElement("div");
      userElement.innerHTML = `
        <p><strong>Name:</strong> ${user.name}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Phone:</strong> ${user.phone}</p>
        <p><strong>City:</strong> ${user.address.city}</p>
        <hr>
      `;
      userDetails.appendChild(userElement);
    });
  } catch (error) {
    // Show a helpful message if the request or JSON conversion fails.
    userDetails.textContent = `Unable to load users. ${error.message}`;
  }
}
