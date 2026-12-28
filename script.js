
let products = JSON.parse(localStorage.getItem("inventory")) || [];

let editingId = null;

function saveData() {
    localStorage.setItem("inventory", JSON.stringify(products));
}

function showForm() {
    const form = document.getElementById("productForm");
    form.style.display =
        form.style.display === "none" ? "flex" : "none";
}

function saveProduct() {
    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("category").value.trim();
    const quantity = Number(document.getElementById("quantity").value);
    const price = Number(document.getElementById("price").value);

    if (!name || !category ||
        document.getElementById("quantity").value === "" ||
        document.getElementById("price").value === "" ||
        !Number.isInteger(quantity) ||
        quantity < 0 || !Number.isFinite(price) || price < 0) {
        alert("Please enter valid product details!");
        return;
    }

    if (editingId !== null) {
        const product = products.find(p => p.id === editingId);

        if (product) {
            product.name = name;
            product.category = category;
            product.quantity = quantity;
            product.price = price;
        }
    } else {
        products.push({
            id: Date.now(),
            name,
            category,
            quantity,
            price
        });
    }

    editingId = null;
    saveData();
    clearForm();
    displayProducts();
}

function clearForm() {
    document.getElementById("productName").value = "";
    document.getElementById("category").value = "";
    document.getElementById("quantity").value = "";
    document.getElementById("price").value = "";
    document.getElementById("productForm").style.display = "none";
}

function editProduct(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    editingId = id;

    document.getElementById("productName").value = product.name;
    document.getElementById("category").value = product.category;
    document.getElementById("quantity").value = product.quantity;
    document.getElementById("price").value = product.price;
    document.getElementById("productForm").style.display = "flex";
}

function deleteProduct(id) {
    if (!confirm("Delete this product?")) return;

    products = products.filter(p => p.id !== id);

    if (editingId === id) {
        editingId = null;
        clearForm();
    }

    saveData();
    displayProducts();
}

function displayProducts() {
    const list = document.getElementById("productList");
    const search = document.getElementById("search").value.toLowerCase();

    list.innerHTML = "";

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 6;
        cell.textContent = "No products found.";
        row.appendChild(cell);
        list.appendChild(row);
    }

    filtered.forEach(product => {
        const row = document.createElement("tr");

        const statusText =
            product.quantity === 0 ? "Out of Stock" :
            product.quantity <= 5 ? "Low Stock" : "In Stock";

        const statusClass =
            product.quantity === 0 ? "out" :
            product.quantity <= 5 ? "low" : "in-stock";

        const values = [
            product.name,
            product.category,
            product.quantity,
            "₹" + product.price
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "status " + statusClass;
        badge.textContent = statusText;
        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.className = "edit-btn";
        edit.onclick = () => editProduct(product.id);

        const del = document.createElement("button");
        del.textContent = "Delete";
        del.className = "delete-btn";
        del.onclick = () => deleteProduct(product.id);

        actionCell.append(edit, del);
        row.appendChild(actionCell);

        list.appendChild(row);
    });

    updateDashboard();
}

function updateDashboard() {
    const totalProducts = products.length;

    const totalStock = products.reduce(
        (sum, p) => sum + p.quantity, 0
    );

    const lowStock = products.filter(
        p => p.quantity <= 5
    ).length;

    const stockValue = products.reduce(
        (sum, p) => sum + p.quantity * p.price, 0
    );

    document.getElementById("totalProducts").textContent = totalProducts;
    document.getElementById("totalStock").textContent = totalStock;
    document.getElementById("lowStock").textContent = lowStock;
    document.getElementById("stockValue").textContent =
        "₹" + stockValue.toLocaleString("en-IN");

    updateAlerts();

    document.getElementById("summary").textContent =
        `You have ${totalProducts} different products and ${totalStock} total stock units. The current estimated stock value is ₹${stockValue.toLocaleString("en-IN")}.`;
}

function updateAlerts() {
    const alertList = document.getElementById("alertList");
    alertList.innerHTML = "";

    const lowItems = products.filter(p => p.quantity <= 5);

    if (lowItems.length === 0) {
        alertList.textContent = "All products have sufficient stock.";
        return;
    }

    lowItems.forEach(product => {
        const item = document.createElement("div");
        item.className = "alert-item";
        item.textContent =
            `${product.name} - Only ${product.quantity} units left!`;

        alertList.appendChild(item);
    });
}

displayProducts();
