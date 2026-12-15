import { OnlineApi } from "./online-api.js";

function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = text;
  return item;
}

export async function mountAccount(root) {
  let user = null;
  let organizations = [];
  let isMasterTemplateAdmin = false;
  let loading = false;
  let errorMessage = "";
  let statusMessage = "";
  let emailValue = "";
  let passwordValue = "";
  let organizationName = "";

  function field(labelText, type, value, autocomplete) {
    const label = node("label", "account-field", labelText);
    const input = document.createElement("input");
    input.type = type === "email" ? "text" : type;
    input.value = value;
    input.required = type !== "email" && type !== "password";
    if (type === "email") input.inputMode = "email";
    if (autocomplete) input.autocomplete = autocomplete;
    label.appendChild(input);
    return { label, input };
  }

  function render() {
    root.replaceChildren();
    root.append(
      node("p", "account-eyebrow", "Akun Saya"),
      node("h2", "account-title", user ? "Informasi akun" : "Masuk atau buat akun"),
      node("p", "account-intro", user
        ? "Kelola akun dan organisasi tempat survei Anda disimpan."
        : "Masuk untuk melihat survei online, atau buat akun baru.")
    );

    if (!OnlineApi.isConfigured()) {
      root.appendChild(node("p", "account-notice is-error",
        "Supabase belum dikonfigurasi. Isi URL dan publishable key di assets/js/config.js."));
      return;
    }

    if (user) {
      const card = node("section", "account-card");
      card.append(
        node("h3", "", user.name || user.email),
        node("p", "account-muted", user.email)
      );
      if (organizations.length) {
        const orgList = node("ul", "account-organizations");
        organizations.forEach(organization => {
          orgList.appendChild(node("li", "", `${organization.name} · ${organization.role}`));
        });
        card.append(node("h4", "", "Organisasi Anda"), orgList);
      } else {
        card.appendChild(node("p", "account-notice",
          "Akun belum memiliki organisasi. Buat organisasi agar Anda dapat menyimpan survei online."));
        const form = document.createElement("form");
        form.className = "account-form account-form--organization";
        const name = field("Nama organisasi", "text", organizationName, "organization");
        name.input.maxLength = 160;
        name.input.addEventListener("input", () => { organizationName = name.input.value; });
        const submit = node("button", "account-button", loading ? "Membuat…" : "Buat organisasi");
        submit.type = "submit";
        submit.disabled = loading;
        form.append(name.label, submit);
        form.addEventListener("submit", async event => {
          event.preventDefault();
          organizationName = name.input.value.trim();
          if (!organizationName) return;
          loading = true;
          errorMessage = "";
          statusMessage = "";
          render();
          if (action === "recover") {
            statusMessage = "Masukkan email akun Anda. Kami akan mengirimkan petunjuk untuk mengatur ulang kata sandi.";
            const guidance = node("p", "account-notice", statusMessage);
            guidance.setAttribute("role", "status");
            root.appendChild(guidance);
          }
          try {
            await OnlineApi.createOrganization(organizationName);
            organizations = await OnlineApi.listOrganizations();
            organizationName = "";
            statusMessage = "Organisasi berhasil dibuat.";
          } catch (error) {
            errorMessage = OnlineApi.authMessage(error, "general");
          } finally {
            loading = false;
            render();
          }
        });
        card.appendChild(form);
      }

      const actions = node("div", "account-actions");
      if (isMasterTemplateAdmin) {
        const masterGenerator = node("a", "account-button secondary", "Generator Master");
        masterGenerator.href = "#/generator-master";
        actions.appendChild(masterGenerator);
      }
      const dashboard = node("a", "account-button secondary", "Kembali ke Beranda");
      dashboard.href = "#/beranda";
      const signOut = node("button", "account-button secondary", loading ? "Memproses…" : "Keluar");
      signOut.type = "button";
      signOut.disabled = loading;
      signOut.addEventListener("click", async () => {
        loading = true;
        errorMessage = "";
        statusMessage = "";
        render();
        try {
          await OnlineApi.signOut();
          user = null;
          organizations = [];
          isMasterTemplateAdmin = false;
          statusMessage = "Anda telah keluar dari akun.";
        } catch (error) {
          errorMessage = OnlineApi.authMessage(error, "general");
        } finally {
          loading = false;
          render();
        }
      });
      actions.append(dashboard, signOut);
      card.appendChild(actions);
      root.appendChild(card);
    } else {
      const form = document.createElement("form");
      form.className = "account-form";
      const email = field("Email", "email", emailValue, "username");
      const password = field("Kata sandi", "password", passwordValue, "current-password");
      email.input.addEventListener("input", () => { emailValue = email.input.value; });
      password.input.addEventListener("input", () => { passwordValue = password.input.value; });
      const actions = node("div", "account-actions");
      const signIn = node("button", "account-button", loading ? "Memproses…" : "Masuk");
      signIn.type = "submit";
      signIn.disabled = loading;
      const signUp = node("button", "account-button secondary", "Daftar akun");
      signUp.type = "button";
      signUp.disabled = loading;
      const recover = node("button", "account-button secondary", "Lupa kata sandi?");
      recover.type = "button";
      recover.disabled = loading;
      actions.append(signIn, signUp, recover);
      form.append(email.label, password.label, actions);

      async function authenticate(action) {
        emailValue = email.input.value.trim();
        passwordValue = password.input.value;
        if (!OnlineApi.isValidEmail(emailValue)) {
          errorMessage = "Format email belum benar. Periksa kembali alamat email Anda.";
          statusMessage = "";
          render();
          return;
        }
        if (action !== "recover" && !passwordValue) {
          errorMessage = action === "signup"
            ? "Kata sandi belum memenuhi ketentuan keamanan."
            : "Email atau kata sandi tidak sesuai. Periksa kembali dan coba lagi.";
          statusMessage = "";
          render();
          return;
        }
        loading = true;
        errorMessage = "";
        statusMessage = "";
        render();
        try {
          if (action === "recover") {
            statusMessage = "Masukkan email akun Anda. Kami akan mengirimkan petunjuk untuk mengatur ulang kata sandi.";
            await OnlineApi.requestPasswordReset(emailValue);
            statusMessage = "Jika alamat tersebut terdaftar, petunjuk pengaturan ulang kata sandi akan dikirim ke email Anda.";
          } else if (action === "signup") {
            const result = await OnlineApi.signUp(emailValue, passwordValue);
            if (result.confirmationRequired) {
              statusMessage = "Akun berhasil dibuat. Silakan periksa email untuk melakukan konfirmasi. Silakan buka tautan konfirmasi yang kami kirim ke email Anda.";
              return;
            }
            user = result.user;
            organizations = await OnlineApi.listOrganizations();
            location.hash = "#/beranda";
          } else {
            user = await OnlineApi.signIn(emailValue, passwordValue);
            organizations = await OnlineApi.listOrganizations();
            location.hash = "#/beranda";
          }
        } catch (error) {
          errorMessage = OnlineApi.authMessage(error, action);
        } finally {
          loading = false;
          render();
        }
      }

      form.addEventListener("submit", event => {
        event.preventDefault();
        void authenticate("signin");
      });
      signUp.addEventListener("click", () => void authenticate("signup"));
      recover.addEventListener("click", () => void authenticate("recover"));
      root.appendChild(form);
    }

    if (errorMessage) {
      const error = node("p", "account-notice is-error", errorMessage);
      error.setAttribute("role", "alert");
      root.appendChild(error);
    }
    if (statusMessage) {
      const status = node("p", "account-notice", statusMessage);
      status.setAttribute("role", "status");
      root.appendChild(status);
    }
  }

  async function refresh() {
    if (!OnlineApi.isConfigured()) {
      render();
      return;
    }
    loading = true;
    render();
    isMasterTemplateAdmin = false;
    try {
      user = await OnlineApi.getUser();
      isMasterTemplateAdmin = user ? await OnlineApi.isMasterTemplateAdmin() : false;
      organizations = user ? await OnlineApi.listOrganizations() : [];
      errorMessage = "";
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  await refresh();
  return { refresh, destroy() { root.replaceChildren(); } };
}
