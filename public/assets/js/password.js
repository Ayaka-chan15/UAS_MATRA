document.addEventListener("DOMContentLoaded",()=>{
    const form=document.querySelector("[data-password-page]");if(!form)return;
    const reset=form.dataset.passwordPage==="reset";
    const params=new URLSearchParams(location.hash.slice(1));
    const token=params.get("token"),email=params.get("email");
    if(reset){history.replaceState(null,"",location.pathname);if(!token || !email){form.querySelector('[role="alert"]').textContent="Tautan reset tidak lengkap. Minta tautan baru.";form.querySelector("button").disabled=true;return;}}
    MatraUI.bindForm(form,async values=>{
        if(reset && values.password!==values.password_confirmation)throw new Error("Konfirmasi password tidak sesuai.");
        const response=await MatraAuth.request(reset?"/api/reset-password":"/api/forgot-password",{method:"POST",body:reset?{...values,token,email}:values});
        form.querySelector("[data-password-message]").textContent=response.message;
        form.reset();
        if(reset)form.querySelectorAll("input").forEach(input=>input.disabled=true);
    });
});
