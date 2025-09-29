document.addEventListener("DOMContentLoaded", () => {
  // Toggle password visibility on all forms
  const passwordInputs = document.querySelectorAll('input[type="password"]');
  passwordInputs.forEach(input => {
    const eyeIcon = document.createElement("span");
    eyeIcon.textContent = "👁️";
    eyeIcon.style.cursor = "pointer";
    eyeIcon.style.position = "absolute";
    eyeIcon.style.right = "10px";
    eyeIcon.style.top = "50%";
    eyeIcon.style.transform = "translateY(-50%)";

    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);
    wrapper.appendChild(eyeIcon);

    eyeIcon.addEventListener("click", () => {
      input.type = input.type === "password" ? "text" : "password";
    });
  });

  // Optional: password confirmation on signup.html
  const signupForm = document.querySelector('form[action="register.php"]');
  if (signupForm) {
    // Add confirm password field dynamically
    const passwordField = signupForm.querySelector('input[name="password"]');
    const confirmInput = document.createElement("input");
    confirmInput.type = "password";
    confirmInput.placeholder = "Confirm Password";
    confirmInput.required = true;
    passwordField.insertAdjacentElement("afterend", confirmInput);

    signupForm.addEventListener("submit", (e) => {
      if (passwordField.value !== confirmInput.value) {
        e.preventDefault();
        alert("Passwords do not match!");
      }
    });
  }

  // Basic form empty check on submit
  const forms = document.querySelectorAll("form");
  forms.forEach(form => {
    form.addEventListener("submit", (e) => {
      const inputs = form.querySelectorAll("input[required]");
      for (let input of inputs) {
        if (!input.value.trim()) {
          e.preventDefault();
          alert("Please fill in all fields.");
          input.focus();
          return;
        }
      }
    });
  });
});
