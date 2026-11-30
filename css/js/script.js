
// ======================================
// INVOICE CREATE PAGE
// ======================================

const invoiceForm = document.getElementById("invoiceForm");

if (invoiceForm) {

    const quantityInput = document.getElementById("quantity");
    const priceInput = document.getElementById("price");

    const subtotalElement = document.getElementById("subtotal");
    const gstElement = document.getElementById("gst");
    const totalElement = document.getElementById("total");

    // Automatic GST calculation
    function calculateTotal() {

        const quantity = Number(quantityInput.value) || 0;
        const price = Number(priceInput.value) || 0;

        const subtotal = quantity * price;
        const gst = subtotal * 0.18;
        const total = subtotal + gst;

        subtotalElement.textContent = "₹" + subtotal.toFixed(2);
        gstElement.textContent = "₹" + gst.toFixed(2);
        totalElement.textContent = "₹" + total.toFixed(2);
    }

    quantityInput.addEventListener("input", calculateTotal);
    priceInput.addEventListener("input", calculateTotal);

    // Save invoice
    invoiceForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const subtotal = Number(quantityInput.value) * Number(priceInput.value);
        const gst = subtotal * 0.18;
        const total = subtotal + gst;

        const invoice = {
            invoiceNumber: document.getElementById("invoiceNumber").value.trim(),
            invoiceDate: document.getElementById("invoiceDate").value,
            dueDate: document.getElementById("dueDate").value,
            customerName: document.getElementById("customerName").value.trim(),
            customerEmail: document.getElementById("customerEmail").value.trim(),
            customerAddress: document.getElementById("customerAddress").value.trim(),
            productName: document.getElementById("productName").value.trim(),
            quantity: Number(quantityInput.value),
            price: Number(priceInput.value),
            subtotal: subtotal,
            gst: gst,
            total: total,
            status: "Pending"
        };

        let invoices = JSON.parse(localStorage.getItem("invoices")) || [];

        if (invoices.some(item =>
            item.invoiceNumber.toLowerCase() === invoice.invoiceNumber.toLowerCase()
        )) {
            alert("This invoice number already exists!");
            return;
        }

        invoices.push(invoice);

        localStorage.setItem("invoices", JSON.stringify(invoices));

        alert("Invoice saved successfully!");

        window.location.href = "invoices.html";
    });
}


// ======================================
// MANAGE INVOICES PAGE
// ======================================

const invoiceTableBody = document.getElementById("invoiceTableBody");

if (invoiceTableBody) {

    const invoices = JSON.parse(localStorage.getItem("invoices")) || [];

    // Add saved invoices to the table
    invoices.forEach(function(invoice) {

        const row = document.createElement("tr");

        const date = new Date(invoice.invoiceDate + "T00:00:00");

        const formattedDate = date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

        const values = [
            invoice.invoiceNumber,
            invoice.customerName,
            formattedDate,
            "₹" + Number(invoice.total).toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Status
        const statusCell = document.createElement("td");
        const status = document.createElement("span");

        status.textContent = invoice.status || "Pending";
        status.className = "pending";

        statusCell.appendChild(status);
        row.appendChild(statusCell);

        // View button
        const actionCell = document.createElement("td");
        const viewLink = document.createElement("a");

        viewLink.href = "invoice-details.html?id=" +
    encodeURIComponent(invoice.invoiceNumber);

viewLink.className = "view-btn";
viewLink.textContent = "View";;

        actionCell.appendChild(viewLink);
        row.appendChild(actionCell);

        invoiceTableBody.appendChild(row);
    });

    // Update invoice statistics
    const totalElement = document.getElementById("totalInvoices");
    const paidElement = document.getElementById("paidInvoices");
    const pendingElement = document.getElementById("pendingInvoices");

    if (totalElement) {
        totalElement.textContent = 120 + invoices.length;
    }

    if (paidElement) {
        paidElement.textContent = 85;
    }

    if (pendingElement) {
        pendingElement.textContent = 35 + invoices.length;
    }
}

// ======================================
// INVOICE DETAILS PAGE
// ======================================

const detailsContainer = document.getElementById("invoiceDetails");

if (detailsContainer) {

    const params = new URLSearchParams(window.location.search);
    const invoiceId = params.get("id");

    const invoices = JSON.parse(localStorage.getItem("invoices")) || [];

    const invoice = invoices.find(function(item) {
        return item.invoiceNumber === invoiceId;
    });

    if (invoice) {

        detailsContainer.innerHTML = `
            <h2>Invoice Information</h2>

            <p><strong>Invoice Number:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Invoice Date:</strong> ${invoice.invoiceDate}</p>
            <p><strong>Due Date:</strong> ${invoice.dueDate}</p>

            <hr>

            <h2>Customer Information</h2>

            <p><strong>Name:</strong> ${invoice.customerName}</p>
            <p><strong>Email:</strong> ${invoice.customerEmail}</p>
            <p><strong>Address:</strong> ${invoice.customerAddress}</p>

            <hr>

            <h2>Product Information</h2>

            <p><strong>Product:</strong> ${invoice.productName}</p>
            <p><strong>Quantity:</strong> ${invoice.quantity}</p>
            <p><strong>Price:</strong> ₹${Number(invoice.price).toFixed(2)}</p>

            <hr>

            <h2>Amount Summary</h2>

            <p><strong>Subtotal:</strong> ₹${Number(invoice.subtotal).toFixed(2)}</p>
            <p><strong>GST (18%):</strong> ₹${Number(invoice.gst).toFixed(2)}</p>
            <h2>Total Amount: ₹${Number(invoice.total).toFixed(2)}</h2>
        `;

    } else {

        detailsContainer.innerHTML = `
            <h2>Invoice Not Found</h2>
            <p>This invoice does not exist or has not been saved in this browser.</p>
        `;

    }
}
