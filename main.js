

const defaultRooms = [
    {
        id: 101,
        name: "Single Room",
        type: "Single",
        price: 1500,
        capacity: 1,
        description: "A comfortable room for one guest.",
        image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800",
        status: "Available"
    },
    {
        id: 102,
        name: "Double Room",
        type: "Double",
        price: 2500,
        capacity: 2,
        description: "A spacious room for two guests.",
        image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800",
        status: "Available"
    },
    {
        id: 103,
        name: "Family Room",
        type: "Family",
        price: 4000,
        capacity: 4,
        description: "A relaxing room suitable for families.",
        image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800",
        status: "Available"
    }
];

function getData(key, fallback) {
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
    let rooms = getData("gh_rooms", []);

    if (!Array.isArray(rooms) || rooms.length === 0) {
        rooms = defaultRooms;
        saveData("gh_rooms", rooms);
    }

    // Add sample images to existing rooms without deleting room data.
    rooms = rooms.map(room => {
        const defaultRoom = defaultRooms.find(
            item => String(item.id) === String(room.id)
        );

        return {
            ...room,
            name: room.name || room.roomName || room.type || "Hotel Room",
            price: Number(room.price) || 0,
            capacity: Number(room.capacity) || 1,
            image: room.image || (defaultRoom ? defaultRoom.image : ""),
            description: room.description ||
                (defaultRoom ? defaultRoom.description : "Comfortable hotel room.")
        };
    });

    saveData("gh_rooms", rooms);
    return rooms;
}

function getReservations() {
    return getData("gh_reservations", []);
}

function getCustomers() {
    return getData("gh_customers", []);
}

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

function displayRooms() {
    const roomList = document.getElementById("roomList");
    const rooms = getRooms();

    if (!rooms.length) {
        roomList.innerHTML = "<p>No rooms available at the moment.</p>";
        return;
    }

    roomList.innerHTML = rooms.map(room => {
        const roomName = room.name || room.type || "Hotel Room";
        const hidden = String(room.status || "").toLowerCase() === "hidden";

        if (hidden) return "";

        return `
            <div class="room-card">
                <img
                    src="${safe(room.image)}"
                    alt="${safe(roomName)}"
                    class="room-image"
                    onerror="this.src='https://placehold.co/800x500?text=Hotel+Room'"
                >

                <div class="room-info">
                    <h3>${safe(roomName)}</h3>
                    <p>${safe(room.description)}</p>
                    <p>Capacity: ${safe(room.capacity)} guest(s)</p>
                    <p class="room-price">${peso(room.price)} / night</p>

                    <button
                        type="button"
                        class="select-room-btn"
                        onclick="selectRoom('${safe(room.id)}')">
                        Reserve This Room
                    </button>
                </div>
            </div>
        `;
    }).join("");

    if (!roomList.innerHTML.trim()) {
        roomList.innerHTML = "<p>No rooms available at the moment.</p>";
    }
}

function selectRoom(roomId) {
    const select = document.getElementById("roomSelect");
    select.value = String(roomId);

    document.getElementById("reservation").scrollIntoView({
        behavior: "smooth"
    });

    calculateTotal();
}

function loadRoomOptions() {
    const select = document.getElementById("roomSelect");
    const rooms = getRooms();

    select.innerHTML = '<option value="">Choose a room</option>';

    rooms.forEach(room => {
        if (String(room.status || "").toLowerCase() === "hidden") return;

        const option = document.createElement("option");
        option.value = room.id;
        option.textContent = `${room.name || room.type} - ${peso(room.price)} per night`;
        select.appendChild(option);
    });
}

function nightsBetween(checkin, checkout) {
    const start = new Date(checkin + "T00:00:00");
    const end = new Date(checkout + "T00:00:00");

    return Math.round((end - start) / 86400000);
}

function isAvailable(roomId, checkin, checkout) {
    const reservations = getReservations();

    return !reservations.some(reservation => {
        if (String(reservation.roomId) !== String(roomId)) return false;

        const status = String(reservation.status || "").toLowerCase();

        if (["rejected", "cancelled", "completed"].includes(status)) {
            return false;
        }

        const oldStart = reservation.checkin || reservation.checkIn;
        const oldEnd = reservation.checkout || reservation.checkOut;

        if (!oldStart || !oldEnd) return false;

        return checkin < oldEnd && checkout > oldStart;
    });
}

function calculateTotal() {
    const roomId = document.getElementById("roomSelect").value;
    const checkin = document.getElementById("checkin").value;
    const checkout = document.getElementById("checkout").value;

    const room = getRooms().find(
        item => String(item.id) === String(roomId)
    );

    const nights = nightsBetween(checkin, checkout);

    if (!room || !checkin || !checkout || nights <= 0) {
        document.getElementById("totalAmount").textContent = peso(0);
        return;
    }

    document.getElementById("totalAmount").textContent =
        peso(room.price * nights);
}

function showMessage(message, success) {
    const messageElement = document.getElementById("message");
    messageElement.textContent = message;
    messageElement.style.color = success ? "green" : "red";
}

function setDateMinimums() {
    const today = new Date();
    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    document.getElementById("checkin").min = localToday;
    document.getElementById("checkout").min = localToday;
}

document.getElementById("checkin").addEventListener("change", function () {
    const checkout = document.getElementById("checkout");

    checkout.min = this.value;

    if (checkout.value && checkout.value <= this.value) {
        checkout.value = "";
    }

    calculateTotal();
});

document.getElementById("checkout").addEventListener("change", calculateTotal);
document.getElementById("roomSelect").addEventListener("change", calculateTotal);

document.getElementById("reservationForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("contactNumber").value.trim();
    const email = document.getElementById("email").value.trim();
    const roomId = document.getElementById("roomSelect").value;
    const checkin = document.getElementById("checkin").value;
    const checkout = document.getElementById("checkout").value;
    const guests = Number(document.getElementById("guests").value);
    const requests = document.getElementById("requests").value.trim();

    const rooms = getRooms();
    const room = rooms.find(item => String(item.id) === String(roomId));

    if (!room) {
        showMessage("Please select a valid room.", false);
        return;
    }

    const nights = nightsBetween(checkin, checkout);

    if (!checkin || !checkout || nights <= 0) {
        showMessage("Please select valid check-in and check-out dates.", false);
        return;
    }

    if (guests < 1 || guests > Number(room.capacity)) {
        showMessage(`This room can only accommodate ${room.capacity} guest(s).`, false);
        return;
    }

    if (!isAvailable(roomId, checkin, checkout)) {
        showMessage("Sorry, this room is already reserved for those dates.", false);
        return;
    }

    const total = Number(room.price) * nights;

    const reservation = {
        id: Date.now(),
        name: name,
        phone: phone,
        email: email,
        roomId: room.id,
        roomName: room.name || room.type,
        checkin: checkin,
        checkout: checkout,
        guests: guests,
        nights: nights,
        total: total,
        requests: requests,
        status: "Pending",
        paymentStatus: "Unpaid",
        createdAt: new Date().toISOString()
    };

    const reservations = getReservations();
    reservations.push(reservation);
    saveData("gh_reservations", reservations);

    let customers = getCustomers();

    const existingCustomer = customers.find(
        customer => customer.phone === phone
    );

    if (existingCustomer) {
        existingCustomer.name = name;
        existingCustomer.email = email;
        existingCustomer.bookingCount =
            Number(existingCustomer.bookingCount || 0) + 1;
    } else {
        customers.push({
            id: Date.now(),
            name: name,
            phone: phone,
            email: email,
            bookingCount: 1
        });
    }

    saveData("gh_customers", customers);

    showMessage(
        "Reservation submitted successfully! Please wait for admin confirmation.",
        true
    );

    this.reset();
    document.getElementById("totalAmount").textContent = peso(0);
    setDateMinimums();
});

displayRooms();
loadRoomOptions();
setDateMinimums();
