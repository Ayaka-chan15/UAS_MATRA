document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("[data-password-page]");
    if (!form) return;

    const isReset = form.dataset.passwordPage === "reset";
    const hashParams = new URLSearchParams(location.hash.slice(1));
    const token = hashParams.get("token");
    const email = hashParams.get("email");

    if (isReset) {
        history.replaceState(null, "", location.pathname);

        if (!token || !email) {
            form.querySelector('[role="alert"]').textContent = "Tautan reset tidak lengkap. Minta tautan baru.";
            form.querySelector("button").disabled = true;
            return;
        }
    }

    MatraUI.bindForm(form, async values => {
        if (isReset && values.password !== values.password_confirmation) {
            throw new Error("Konfirmasi password tidak sesuai.");
        }

        const response = await MatraAuth.request(
            isReset ? "/api/reset-password" : "/api/forgot-password",
            {
                method: "POST",
                body: isReset ? {...values, token, email} : values,
            },
        );

        form.querySelector("[data-password-message]").textContent = response.message;
        form.reset();

        if (isReset) {
            form.querySelectorAll("input").forEach(input => {
                input.disabled = true;
            });
        }
    });
});
