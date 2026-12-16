
// ==========================================
// GRAND HAVEN HOTEL
// COMPLETE ADMIN MANAGEMENT SYSTEM
// ==========================================


// ==========================================
// 1. ADMIN ACCOUNT
// ==========================================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Admin123";


// ==========================================
// 2. LOCAL STORAGE
// ==========================================

function getData(key, fallback = []) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch (error) {
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getRooms() {
    return getData("gh_rooms");
}

function getReservations() {
    return getData("gh_reservations");
}

function getCustomers() {
    return getData("gh_customers");
}


// ==========================================
// 3. HELPER FUNCTIONS
// ==========================================

function peso(amount) {
    return "₱" + Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// ==========================================
// 4. LOGIN SYSTEM
// ==========================================

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username =
        document.getElementById("username").value.trim();

    const password =
        document.getElementById("password").value;

    if (
        username === ADMIN_USERNAME &&
        password === ADMIN_PASSWORD
    ) {
        sessionStorage.setItem("gh_admin", "true");
        showAdmin();
    } else {
        const message =
            document.getElementById("loginMessage");

        message.textContent = "Incorrect username or password.";
        message.style.color = "red";
    }
});

function showAdmin() {
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("adminPage").style.display = "flex";

    refreshAll();
}

document.getElementById("logoutBtn").addEventListener("click", function() {
    sessionStorage.removeItem("gh_admin");
    location.reload();
});


// ==========================================
// 5. NAVIGATION
// ==========================================

document.querySelectorAll(".nav-btn").forEach(button => {

    button.addEventListener("click", function() {

        const sectionName = this.dataset.section;

        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        document.querySelectorAll(".section").forEach(section => {
            section.classList.remove("active");
        });

        this.classList.add("active");

        const selectedSection =
            document.getElementById(sectionName);

        if (selectedSection) {
            selectedSection.classList.add("active");
        }

        document.getElementById("pageTitle").textContent =
            sectionName.charAt(0).toUpperCase() +
            sectionName.slice(1);

        refreshAll();
    });

});


// ==========================================
// 6. REFRESH ALL DATA
// ==========================================

function refreshAll() {
    renderDashboard();
    renderRooms();
    renderReservations();
    renderCustomers();
    renderPayments();
}


// ==========================================
// 7. DASHBOARD
// ==========================================

function renderDashboard() {

    const rooms = getRooms();
    const reservations = getReservations();
    const customers = getCustomers();

    const paidAmount = reservations
        .filter(r =>
            String(r.paymentStatus || "Unpaid").toLowerCase() === "paid"
        )
        .reduce((sum, r) => sum + Number(r.total || 0), 0);

    document.getElementById("totalRooms").textContent =
        rooms.filter(r =>
            String(r.status || "").toLowerCase() !== "hidden"
        ).length;

    document.getElementById("totalReservations").textContent =
        reservations.length;

    document.getElementById("totalCustomers").textContent =
        customers.length;

    document.getElementById("totalPayments").textContent =
        peso(paidAmount);

    const recent = [...reservations].reverse().slice(0, 5);

    const table =
        document.getElementById("recentReservations");

    if (recent.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="4">No reservations yet.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = recent.map(r => `
        <tr>
            <td>${safe(r.name)}</td>
            <td>${safe(r.roomName)}</td>
            <td>${safe(r.checkin || r.checkIn)}</td>
            <td>
                <span class="status">
                    ${safe(r.status || "Pending")}
                </span>
            </td>
        </tr>
    `).join("");
}


// ==========================================
// 8. ROOM MANAGEMENT
// ==========================================

// ADD AND UPDATE ROOM
const amenities = Array.from(
    document.querySelectorAll('input[name="amenities"]:checked')
).map(input => input.value);


const roomForm = document.getElementById("roomForm");

roomForm.addEventListener("submit", function(event) {
    

    event.preventDefault();

    const id = document.getElementById("roomId").value;

    const name =
        document.getElementById("roomName").value.trim();

    const price =
        Number(document.getElementById("roomPrice").value);

    const capacity =
        Number(document.getElementById("roomCapacity").value);

    const image =
        document.getElementById("roomImage").value.trim();

    const description =
        document.getElementById("roomDescription").value.trim();

    if (!name || price <= 0 || capacity <= 0) {
        alert("Please enter valid room information.");
        return;
    }

    let rooms = getRooms();

    if (id) {

        const room = rooms.find(
            r => String(r.id) === String(id)
        );

        if (!room) {
            alert("Room not found.");
            return;
        }

        room.name = name;
        room.type = name;
        room.price = price;
        room.capacity = capacity;
        room.image = image || room.image;
        room.description = description;

        alert("Room updated successfully!");

    } else {

        const newRoom = {
            id: Date.now(),
            name: name,
            type: name,
            price: price,
            capacity: capacity,
            image: image ||
                "https://placehold.co/800x500?text=Hotel+Room",
            description: description,
            status: "Available"
        };

        rooms.push(newRoom);

        alert("Room added successfully!");
    }

    saveData("gh_rooms", rooms);

    resetRoomForm();
    refreshAll();

});


// DISPLAY ROOMS

function renderRooms() {

    const rooms = getRooms();

    const container =
        document.getElementById("adminRoomList");

    if (rooms.length === 0) {
        container.innerHTML = "<p>No rooms found.</p>";
        return;
    }

    container.innerHTML = rooms.map(room => {

        const hidden =
            String(room.status || "").toLowerCase() === "hidden";

        return `
            <div class="admin-room-card">

                <img
                    src="${safe(room.image || "https://placehold.co/800x500?text=Hotel+Room")}"
                    alt="${safe(room.name || room.type)}"
                    onerror="this.src='https://placehold.co/800x500?text=Hotel+Room'"
                >

                <div class="admin-room-info">

                    <h3>${safe(room.name || room.type)}</h3>

                    <p>${safe(room.description)}</p>

                    <p>Capacity: ${safe(room.capacity)} guest(s)</p>

                    <p>
                        <strong>${peso(room.price)} / night</strong>
                    </p>

                    <p>Status: ${hidden ? "Hidden" : "Available"}</p>

                    <button class="action-btn edit-btn"
                        onclick="editRoom('${safe(room.id)}')">
                        Edit
                    </button>

                    <button class="action-btn"
                        onclick="toggleRoom('${safe(room.id)}')">
                        ${hidden ? "Show" : "Hide"}
                    </button>

                    <button class="action-btn delete-btn"
                        onclick="deleteRoom('${safe(room.id)}')">
                        Delete
                    </button>

                </div>
            </div>
        `;

    }).join("");
}


// EDIT ROOM

function editRoom(id) {

    const room = getRooms().find(
        r => String(r.id) === String(id)
    );

    if (!room) return;

    document.getElementById("roomId").value = room.id;

    document.getElementById("roomName").value =
        room.name || room.type || "";

    document.getElementById("roomPrice").value =
        room.price;

    document.getElementById("roomCapacity").value =
        room.capacity;

    document.getElementById("roomImage").value =
        room.image || "";

    document.getElementById("roomDescription").value =
        room.description || "";

    document.getElementById("roomFormTitle").textContent =
        "Edit Room";

    document.getElementById("roomSubmitBtn").textContent =
        "Update Room";

    document.getElementById("cancelRoomEdit").style.display =
        "inline-block";

    document.getElementById("roomForm").scrollIntoView({
        behavior: "smooth"
    });

}


// RESET ROOM FORM

function resetRoomForm() {

    roomForm.reset();

    document.getElementById("roomId").value = "";

    document.getElementById("roomFormTitle").textContent =
        "Add New Room";

    document.getElementById("roomSubmitBtn").textContent =
        "Add Room";

    document.getElementById("cancelRoomEdit").style.display =
        "none";
}

document.getElementById("cancelRoomEdit").addEventListener(
    "click",
    resetRoomForm
);


// HIDE OR SHOW ROOM

function toggleRoom(id) {

    const rooms = getRooms();

    const room = rooms.find(
        r => String(r.id) === String(id)
    );

    if (!room) return;

    room.status =
        String(room.status).toLowerCase() === "hidden"
            ? "Available"
            : "Hidden";

    saveData("gh_rooms", rooms);

    refreshAll();
}


// DELETE ROOM

function deleteRoom(id) {

    const reservations = getReservations();

    const hasActiveReservation = reservations.some(r => {

        if (String(r.roomId) !== String(id)) return false;

        const status =
            String(r.status || "").toLowerCase();

        return ![
            "rejected",
            "cancelled",
            "completed"
        ].includes(status);

    });

    if (hasActiveReservation) {
        alert("Cannot delete room with an active reservation.");
        return;
    }

    if (!confirm("Are you sure you want to delete this room?")) {
        return;
    }

    const rooms = getRooms().filter(
        r => String(r.id) !== String(id)
    );

    saveData("gh_rooms", rooms);

    refreshAll();
}


// ==========================================
// 9. RESERVATION MANAGEMENT
// ==========================================

function renderReservations(search = "") {

    const reservations = getReservations();

    const table =
        document.getElementById("reservationTable");

    const filtered = reservations.filter(r => {

        const text = [
            r.name,
            r.phone,
            r.email,
            r.roomName,
            r.id
        ].join(" ").toLowerCase();

        return text.includes(search.toLowerCase());

    });

    if (filtered.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="8">No reservations found.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = filtered.map(r => `

        <tr>

            <td>${safe(r.id)}</td>

            <td>
                ${safe(r.name)}
                <br>
                <small>${safe(r.phone)}</small>
            </td>

            <td>${safe(r.roomName)}</td>

            <td>${safe(r.checkin || r.checkIn)}</td>

            <td>${safe(r.checkout || r.checkOut)}</td>

            <td>${peso(r.total)}</td>

            <td>
                <span class="status">
                    ${safe(r.status || "Pending")}
                </span>
            </td>

            <td>

                <button class="action-btn"
                    onclick="printInvoice('${safe(r.id)}')">
                    Invoice
                </button>

                <button class="action-btn approve-btn"
                    onclick="updateReservation('${safe(r.id)}','Approved')">
                    Approve
                </button>

                <button class="action-btn reject-btn"
                    onclick="updateReservation('${safe(r.id)}','Rejected')">
                    Reject
                </button>

                <button class="action-btn delete-btn"
                    onclick="deleteReservation('${safe(r.id)}')">
                    Delete
                </button>

            </td>

        </tr>

    `).join("");

}


// APPROVE OR REJECT RESERVATION

function updateReservation(id, newStatus) {

    const reservations = getReservations();

    const reservation = reservations.find(
        r => String(r.id) === String(id)
    );

    if (!reservation) return;

    if (newStatus === "Approved") {

        const checkin =
            reservation.checkin || reservation.checkIn;

        const checkout =
            reservation.checkout || reservation.checkOut;

        const conflict = reservations.some(other => {

            if (String(other.id) === String(id)) {
                return false;
            }

            if (
                String(other.roomId) !==
                String(reservation.roomId)
            ) {
                return false;
            }

            const status =
                String(other.status || "").toLowerCase();

            if ([
                "rejected",
                "cancelled",
                "completed"
            ].includes(status)) {
                return false;
            }

            const otherStart =
                other.checkin || other.checkIn;

            const otherEnd =
                other.checkout || other.checkOut;

            return (
                checkin < otherEnd &&
                checkout > otherStart
            );

        });

        if (conflict) {
            alert("This room has another reservation for the same dates.");
            return;
        }
    }

    reservation.status = newStatus;

    saveData("gh_reservations", reservations);

    refreshAll();

    alert("Reservation updated to " + newStatus);

}


// DELETE RESERVATION

function deleteReservation(id) {

    if (!confirm("Delete this reservation?")) return;

    const reservations = getReservations().filter(
        r => String(r.id) !== String(id)
    );

    saveData("gh_reservations", reservations);

    refreshAll();
}


// SEARCH RESERVATIONS

document.getElementById("searchReservation")
    .addEventListener("input", function() {

        renderReservations(this.value);

    });


// ==========================================
// 10. CUSTOMER MANAGEMENT
// ==========================================

function renderCustomers(search = "") {

    const customers = getCustomers();

    const table =
        document.getElementById("customerTable");

    const filtered = customers.filter(c => {

        const text = [
            c.name,
            c.phone,
            c.email
        ].join(" ").toLowerCase();

        return text.includes(search.toLowerCase());

    });

    if (filtered.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="5">No customers found.</td>
            </tr>
        `;

        return;
    }

    table.innerHTML = filtered.map(c => `

        <tr>

            <td>${safe(c.name)}</td>

            <td>${safe(c.phone)}</td>

            <td>${safe(c.email)}</td>

            <td>${safe(c.bookingCount || 0)}</td>

            <td>

                <button class="action-btn edit-btn"
                    onclick="editCustomer('${safe(c.id)}')">
                    Edit
                </button>

                <button class="action-btn delete-btn"
                    onclick="deleteCustomer('${safe(c.id)}')">
                    Delete
                </button>

            </td>

        </tr>

    `).join("");

}


// EDIT CUSTOMER

function editCustomer(id) {

    const customers = getCustomers();

    const customer = customers.find(
        c => String(c.id) === String(id)
    );

    if (!customer) return;

    const name = prompt(
        "Customer name:",
        customer.name || ""
    );

    if (name === null) return;

    const phone = prompt(
        "Contact number:",
        customer.phone || ""
    );

    if (phone === null) return;

    const email = prompt(
        "Email address:",
        customer.email || ""
    );

    if (email === null) return;

    customer.name = name.trim();
    customer.phone = phone.trim();
    customer.email = email.trim();

    saveData("gh_customers", customers);

    refreshAll();

    alert("Customer updated successfully!");

}


// DELETE CUSTOMER

function deleteCustomer(id) {

    if (!confirm("Are you sure you want to delete this customer?")) {
        return;
    }

    const customers = getCustomers().filter(
        c => String(c.id) !== String(id)
    );

    saveData("gh_customers", customers);

    refreshAll();

    alert("Customer deleted successfully!");

}


// SEARCH CUSTOMERS

document.getElementById("searchCustomer")
    .addEventListener("input", function() {

        renderCustomers(this.value);

    });


// ==========================================
// 11. PAYMENT MANAGEMENT
// ==========================================

function renderPayments() {

    const reservations = getReservations();

    const table =
        document.getElementById("paymentTable");

    if (reservations.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6">No payment records found.</td>
            </tr>
        `;

        return;
    }

    table.innerHTML = reservations.map(r => `

        <tr>

            <td>${safe(r.id)}</td>

            <td>${safe(r.name)}</td>

            <td>${safe(r.roomName)}</td>

            <td>${peso(r.total)}</td>

            <td>
                <span class="status">
                    ${safe(r.paymentStatus || "Unpaid")}
                </span>
            </td>

            <td>

                <button class="action-btn approve-btn"
                    onclick="updatePayment('${safe(r.id)}','Paid')">
                    Mark Paid
                </button>

                <button class="action-btn reject-btn"
                    onclick="updatePayment('${safe(r.id)}','Unpaid')">
                    Mark Unpaid
                </button>

                <button class="action-btn"
                    onclick="printInvoice('${safe(r.id)}')">
                    Invoice
                </button>

            </td>

        </tr>

    `).join("");

}


// UPDATE PAYMENT STATUS

function updatePayment(id, status) {

    const reservations = getReservations();

    const reservation = reservations.find(
        r => String(r.id) === String(id)
    );

    if (!reservation) return;

    reservation.paymentStatus = status;

    saveData("gh_reservations", reservations);

    refreshAll();

    alert("Payment status updated to " + status);

}


// ==========================================
// 12. INVOICE GENERATOR
// ==========================================

function printInvoice(id) {

    const reservation = getReservations().find(
        r => String(r.id) === String(id)
    );

    if (!reservation) {
        alert("Reservation not found!");
        return;
    }

    const invoiceNumber = "GH-" + String(reservation.id);

    const customerName = safe(reservation.name);
    const contact = safe(reservation.phone);
    const email = safe(reservation.email);
    const roomName = safe(reservation.roomName);

    const checkin = safe(
        reservation.checkin || reservation.checkIn
    );

    const checkout = safe(
        reservation.checkout || reservation.checkOut
    );

    const nights = Number(reservation.nights || 0);
    const total = Number(reservation.total || 0);

    const paymentStatus =
        reservation.paymentStatus || "Unpaid";

    const reservationStatus =
        reservation.status || "Pending";

    const roomPrice = nights > 0
        ? total / nights
        : total;

    const invoiceWindow = window.open(
        "",
        "_blank",
        "width=800,height=900"
    );

    if (!invoiceWindow) {
        alert("Please allow pop-ups to open the invoice.");
        return;
    }

    invoiceWindow.document.write(`

    <!DOCTYPE html>
    <html lang="en">

    <head>

        <meta charset="UTF-8">

        <meta name="viewport"
            content="width=device-width, initial-scale=1">

        <title>Invoice ${invoiceNumber}</title>

        <style>

            * {
                box-sizing: border-box;
            }

            body {
                font-family: Arial, sans-serif;
                background: #f1f3f6;
                padding: 25px;
                color: #192d47;
            }

            .invoice {
                max-width: 750px;
                margin: auto;
                background: white;
                padding: 40px;
                border-radius: 10px;
            }

            .header {
                text-align: center;
                border-bottom: 3px solid #c99b43;
                padding-bottom: 20px;
            }

            .header h1 {
                color: #192d47;
                margin-bottom: 5px;
            }

            .header p {
                color: #777;
            }

            .invoice-title {
                text-align: center;
                margin: 25px 0;
                letter-spacing: 2px;
            }

            .details {
                display: flex;
                justify-content: space-between;
                gap: 20px;
                margin: 25px 0;
            }

            .details div {
                flex: 1;
            }

            h3 {
                border-bottom: 1px solid #ddd;
                padding-bottom: 8px;
            }

            table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 20px;
            }

            th, td {
                padding: 13px;
                border-bottom: 1px solid #ddd;
                text-align: left;
            }

            th {
                background: #192d47;
                color: white;
            }

            .total {
                text-align: right;
                font-size: 22px;
                font-weight: bold;
                margin-top: 25px;
                color: #bd8c32;
            }

            .payment {
                margin-top: 20px;
                padding: 15px;
                background: #f1f3f6;
                border-radius: 6px;
            }

            .footer {
                text-align: center;
                margin-top: 40px;
                color: #777;
            }

            .print-btn {
                display: block;
                margin: 25px auto;
                padding: 13px 25px;
                background: #192d47;
                color: white;
                border: none;
                border-radius: 6px;
                font-size: 16px;
                cursor: pointer;
            }

            @media(max-width: 600px) {

                body {
                    padding: 10px;
                }

                .invoice {
                    padding: 20px;
                }

                .details {
                    flex-direction: column;
                }

                th, td {
                    padding: 8px;
                    font-size: 13px;
                }

            }

            @media print {

                body {
                    background: white;
                    padding: 0;
                }

                .invoice {
                    box-shadow: none;
                    border-radius: 0;
                    max-width: 100%;
                }

                .print-btn {
                    display: none;
                }

            }

        </style>

    </head>

    <body>

        <div class="invoice">

            <div class="header">

                <h1>GRAND HAVEN HOTEL</h1>

                <p>Comfort and Convenience During Your Stay</p>

            </div>

            <h2 class="invoice-title">
                BOOKING INVOICE
            </h2>

            <div class="details">

                <div>

                    <h3>Invoice Information</h3>

                    <p>
                        <b>Invoice No:</b>
                        ${invoiceNumber}
                    </p>

                    <p>
                        <b>Date:</b>
                        ${new Date().toLocaleDateString()}
                    </p>

                </div>

                <div>

                    <h3>Customer Information</h3>

                    <p>
                        <b>Name:</b>
                        ${customerName}
                    </p>

                    <p>
                        <b>Contact:</b>
                        ${contact}
                    </p>

                    <p>
                        <b>Email:</b>
                        ${email}
                    </p>

                </div>

            </div>

            <h3>Reservation Details</h3>

            <table>

                <thead>

                    <tr>
                        <th>Description</th>
                        <th>Details</th>
                    </tr>

                </thead>

                <tbody>

                    <tr>
                        <td>Room</td>
                        <td>${roomName}</td>
                    </tr>

                    <tr>
                        <td>Check-in</td>
                        <td>${checkin}</td>
                    </tr>

                    <tr>
                        <td>Check-out</td>
                        <td>${checkout}</td>
                    </tr>

                    <tr>
                        <td>Number of Nights</td>
                        <td>${nights}</td>
                    </tr>

                    <tr>
                        <td>Price per Night (estimated)</td>
                        <td>${peso(roomPrice)}</td>
                    </tr>

                </tbody>

            </table>

            <div class="total">
                Total Amount: ${peso(total)}
            </div>

            <div class="payment">

                <p>
                    <b>Reservation Status:</b>
                    ${safe(reservationStatus)}
                </p>

                <p>
                    <b>Payment Status:</b>
                    ${safe(paymentStatus)}
                </p>

            </div>

            <div class="footer">

                <h3>Thank You!</h3>

                <p>
                    Thank you for choosing Grand Haven Hotel.
                </p>

                <p>
                    We hope you enjoy your stay.
                </p>

            </div>

            <button class="print-btn"
                onclick="window.print()">

                Print / Save as PDF

            </button>

        </div>

    </body>

    </html>

    `);

    invoiceWindow.document.close();

}


// ==========================================
// 13. INITIALIZE ADMIN
// ==========================================

if (sessionStorage.getItem("gh_admin") === "true") {
    showAdmin();
}
