
let selectedSaleId = null;

function getCSRFToken() {
    return document.cookie
        .split('; ')
        .find(row => row.startsWith('csrftoken='))
        ?.split('=')[1];
}

document.addEventListener("DOMContentLoaded", () => {

    const detailModal = document.getElementById("saleDetailModal");
    const tbody = document.getElementById("sale-detail-body");
    const totalEl = document.getElementById("sale-total");
    const dateEl = document.getElementById("sale-date");
    const timeEl = document.getElementById("sale-time");
    const saleIdEl = document.getElementById("sale-id");
    const noteEl = document.getElementById("sale-note");

    const viewButtons = document.querySelectorAll(".view-sale-btn");

    viewButtons.forEach(btn => {
        btn.addEventListener("click", async () => {

            const saleId = btn.dataset.id;

            try {
                const response = await fetch(`/sales/${saleId}/detail/`);
                const data = await response.json();

                if (!response.ok) {
                    console.error(data.error);
                    alert(data.error || "Error al cargar detalle");
                    return;
                }

                // Limpiar tabla
                tbody.innerHTML = "";

                // Renderizar productos
                data.items.forEach(item => {
                    const row = document.createElement("tr");

                    row.innerHTML = `
                        <td>${item.product}</td>
                        <td class="text-center">${item.quantity}</td>
                        <td class="text-center">$${item.price.toFixed(2)}</td>
                        <td class="text-center">$${item.subtotal.toFixed(2)}</td>
                    `;

                    tbody.appendChild(row);
                });

                // Actualizar información general
                totalEl.textContent = data.total.toFixed(2);
                dateEl.textContent = data.date;
                timeEl.textContent = data.time;
                saleIdEl.textContent = data.id;

                noteEl.textContent = data.notes
                    ? data.notes
                    : "Sin observaciones";

                // Abrir modal
                detailModal.showModal();

            } catch (error) {
                console.error(error);
                alert("Error de conexión");
            }
        });
    });

    // Anulación de ventas
    const cancelModal = document.getElementById("cancelSaleModal");
    const confirmCancelBtn = document.getElementById("confirm-cancel-btn");

    const cancelButtons = document.querySelectorAll(".cancel-sale-btn");

    cancelButtons.forEach(btn => {
        btn.addEventListener("click", () => {

            if (btn.classList.contains("cursor-not-allowed")) return;

            selectedSaleId = btn.dataset.id;
            cancelModal.showModal();
        });
    });

    confirmCancelBtn.addEventListener("click", async () => {

        if (!selectedSaleId) return;

        try {
            const response = await fetch(`/sales/${selectedSaleId}/cancel/`, {
                method: "POST",
                headers: {
                    "X-CSRFToken": getCSRFToken()
                }
            });

            const data = await response.json();

            if (response.ok) {
                cancelModal.close();
                window.location.reload();

            } else {
                alert(data.error || "Error al anular la venta");
            }

        } catch (error) {
            console.error(error);
            alert("Error de conexión");
        }
    });

});
