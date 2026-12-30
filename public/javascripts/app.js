async function send(el, options) {
    const res = await fetch(el.dataset.api, options);
    const text = await res.text();
    let message = text;
    try {
        const data = JSON.parse(text);
        message = data.message || data.error || "";
    } catch (e) {
        // plain-text reply
    }
    if (!res.ok) return alert(message || "Request failed");
    if (el.dataset.message) alert(el.dataset.message);
    if (el.dataset.next) location.href = el.dataset.next;
    else location.reload();
}

document.addEventListener("submit", (e) => {
    const form = e.target.closest("form[data-api]");
    if (!form) return;
    e.preventDefault();
    const method = form.dataset.method || "POST";
    let data = new FormData(form);
    if (form.enctype === "multipart/form-data") {
        const file = form.querySelector("input[type=file]");
        if (file && !file.files.length) data.delete(file.name);
        return send(form, { method, body: data });
    }
    send(form, { method, body: new URLSearchParams(data) });
});

document.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-api]");
    if (!button) return;
    if (button.dataset.confirm && !confirm(button.dataset.confirm)) return;
    send(button, { method: button.dataset.method || "POST" });
});
