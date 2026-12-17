const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        tabs.forEach((t) => {
            t.classList.remove("active");
            t.setAttribute("aria-selected", "false");
        });
        panels.forEach((p) => p.classList.remove("active"));

        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        document.getElementById(`${tab.dataset.tab}-panel`).classList.add("active");
    });
});

function setupDropzone(dropzoneId, inputId, labelId, previewId) {
    const dropzone = document.getElementById(dropzoneId);
    const input = document.getElementById(inputId);
    const label = document.getElementById(labelId);
    const preview = document.getElementById(previewId);

    const showFile = (file) => {
        if (!file) return;
        label.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
        const url = URL.createObjectURL(file);
        preview.src = url;
        preview.classList.remove("hidden");
    };

    input.addEventListener("change", () => showFile(input.files[0]));

    dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
    });

    dropzone.addEventListener("dragleave", () => {
        dropzone.classList.remove("dragover");
    });

    dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        if (e.dataTransfer.files.length) {
            input.files = e.dataTransfer.files;
            showFile(e.dataTransfer.files[0]);
        }
    });
}

setupDropzone("encode-dropzone", "encode-file", "encode-file-label", "encode-preview");
setupDropzone("decode-dropzone", "decode-file", "decode-file-label", "decode-preview");

function setStatus(el, type, text) {
    el.className = `status ${type}`;
    el.textContent = text;
    el.classList.remove("hidden");
}

// Encode form
document.getElementById("encode-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById("encode-file");
    const messageInput = document.getElementById("encode-message");
    const btn = document.getElementById("encode-btn");
    const status = document.getElementById("encode-status");

    if (!fileInput.files[0]) {
        setStatus(status, "error", "Please select an image first.");
        return;
    }

    const formData = new FormData();
    formData.append("image", fileInput.files[0]);
    formData.append("message", messageInput.value);

    btn.disabled = true;
    btn.textContent = "Encoding...";
    status.classList.add("hidden");

    try {
        const res = await fetch("/api/encode", { method: "POST", body: formData });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || "Encoding failed.");
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const baseName = fileInput.files[0].name.replace(/\.[^.]+$/, "");
        a.href = url;
        a.download = `${baseName}_stegnated.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        setStatus(status, "success", "Message embedded! Your stegnated PNG has been downloaded.");
    } catch (err) {
        setStatus(status, "error", err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = "Stegnate & Download PNG";
    }
});

// Decode form
document.getElementById("decode-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById("decode-file");
    const btn = document.getElementById("decode-btn");
    const status = document.getElementById("decode-status");
    const resultBox = document.getElementById("decode-result");
    const output = document.getElementById("decode-output");

    if (!fileInput.files[0]) {
        setStatus(status, "error", "Please select a PNG image first.");
        return;
    }

    const formData = new FormData();
    formData.append("image", fileInput.files[0]);

    btn.disabled = true;
    btn.textContent = "Decoding...";
    status.classList.add("hidden");
    resultBox.classList.add("hidden");

    try {
        const res = await fetch("/api/decode", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || "Decoding failed.");
        }

        output.textContent = data.message || "(No hidden message found)";
        resultBox.classList.remove("hidden");
    } catch (err) {
        setStatus(status, "error", err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = "Decode Message";
    }
});

document.getElementById("copy-btn").addEventListener("click", async () => {
    const text = document.getElementById("decode-output").textContent;
    const copyBtn = document.getElementById("copy-btn");
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Copied!";
    setTimeout(() => {
        copyBtn.textContent = "Copy";
    }, 1500);
});
