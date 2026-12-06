
const form = document.getElementById("userForm");
const message = document.getElementById("message");
const usersContainer = document.getElementById("users");

async function api(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Request failed");
    }

    return data;
}

async function loadUsers() {
    try {
        const users = await api("/api/users");

        usersContainer.replaceChildren();

        if (users.length === 0) {
            usersContainer.textContent = "No profiles yet.";
        }

        users.forEach(user => {
            const card = document.createElement("div");
            card.className = "user-card";

            const name = document.createElement("h3");
            name.textContent = user.name;

            const email = document.createElement("p");
            email.textContent = user.email;

            const details = document.createElement("p");
            details.textContent =
                `${user.jobTitle} | ${user.location}`;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editUser(user);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete";
            deleteButton.onclick = () => deleteUser(user._id);

            card.append(
                name, email, details, editButton, deleteButton
            );

            usersContainer.appendChild(card);
        });
    } catch (error) {
        message.textContent = error.message;
    }
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const id = document.getElementById("userId").value;

    const user = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        jobTitle: document.getElementById("jobTitle").value,
        location: document.getElementById("location").value
    };

    try {
        await api(id ? `/api/users/${id}` : "/api/users", {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(user)
        });

        message.textContent = "Profile saved successfully";

        resetForm();
        await loadUsers();
    } catch (error) {
        message.textContent = error.message;
    }
});

function editUser(user) {
    document.getElementById("userId").value = user._id;
    document.getElementById("name").value = user.name;
    document.getElementById("email").value = user.email;
    document.getElementById("jobTitle").value = user.jobTitle;
    document.getElementById("location").value = user.location;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteUser(id) {
    if (!confirm("Delete this profile?")) return;

    try {
        await api(`/api/users/${id}`, {
            method: "DELETE"
        });

        message.textContent = "Profile deleted";
        await loadUsers();
    } catch (error) {
        message.textContent = error.message;
    }
}

function resetForm() {
    form.reset();
    document.getElementById("userId").value = "";
}

document.getElementById("cancelEdit")
    .addEventListener("click", resetForm);

loadUsers();
