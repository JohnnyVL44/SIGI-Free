
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('modal-transaction');
    const createBtn = document.getElementById('create-transaction-btn');
    const form = document.getElementById('transaction-form');
    const submitBtn = document.getElementById('submit-transaction-btn');

    const typeInputs = document.querySelectorAll(
        'input[name="transaction_type"]'
    );

    const amountInput = form.querySelector('input[name="amount"]');

    const currentBalance = Number(form.dataset.balance);

    // Abrir modal
    createBtn.addEventListener('click', () => {
        form.reset();
        updateTransactionType();
        modal.showModal();
    });

    // Cambiar tipo de movimiento
    function updateTransactionType() {
        const type = document.querySelector(
            'input[name="transaction_type"]:checked'
        ).value;

        const isIncome = type === 'income';

        submitBtn.textContent = isIncome
            ? 'Registrar ingreso'
            : 'Registrar egreso';

        submitBtn.classList.toggle('bg-green-700', isIncome);
        submitBtn.classList.toggle('hover:bg-green-800', isIncome);
        submitBtn.classList.toggle('bg-red-700', !isIncome);
        submitBtn.classList.toggle('hover:bg-red-800', !isIncome);
    }

    typeInputs.forEach(input => {
        input.addEventListener('change', updateTransactionType);
    });

    // Confirmación de saldo negativo
    const negativeBalanceModal = document.getElementById('negativeBalanceModal');
    const confirmNegativeBalanceBtn = document.getElementById('confirm-negative-balance-btn');

    let pendingSubmission = false;

    form.addEventListener('submit', event => {
        const type = form.querySelector(
            'input[name="transaction_type"]:checked'
        ).value;

        const amount = Number(amountInput.value);

        form.action = type === 'income'
            ? form.dataset.incomeUrl
            : form.dataset.expenseUrl;

        if (
            type === 'expense' &&
            currentBalance >= 0 &&
            currentBalance - amount < 0 &&
            !pendingSubmission
        ) {
            event.preventDefault();
            negativeBalanceModal.showModal();
        }
    });

    confirmNegativeBalanceBtn.addEventListener('click', () => {
        pendingSubmission = true;
        negativeBalanceModal.close();
        form.requestSubmit();
    });
});
