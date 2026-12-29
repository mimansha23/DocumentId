// ==========================================
// DOCUMIND AI - FRONTEND JAVASCRIPT
// ==========================================


// 1. SELECT HTML ELEMENTS

const fileInput = document.getElementById("fileInput");
const dropArea = document.getElementById("dropArea");
const documentFeed = document.getElementById("documentFeed");
const recentFiles = document.getElementById("recentFiles");


// 2. APPLICATION SETTINGS

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_EXTENSIONS = [
    "pdf",
    "docx",
    "txt",
    "jpg",
    "jpeg",
    "png"
];


// 3. DOCUMENT STORAGE

let uploadedFiles = [];


// 4. FILE INPUT EVENT

fileInput.addEventListener("change", (event) => {

    handleFiles(event.target.files);

    fileInput.value = "";

});


// 5. HANDLE UPLOADED FILES

function handleFiles(files) {

    Array.from(files).forEach(file => {

        const extension = file.name.split(".").pop().toLowerCase();

        // Validate file format

        if (!ALLOWED_EXTENSIONS.includes(extension)) {

            showNotification("Unsupported file format!", "error");

            return;

        }

        // Validate file size

        if (file.size > MAX_FILE_SIZE) {

            showNotification("File size must be below 10 MB!", "error");

            return;

        }

        // Create document object

        const document = {

            id: crypto.randomUUID(),

            name: file.name,

            size: formatFileSize(file.size),

            type: extension,

            file: file,

            uploadedAt: new Date()

        };

        uploadedFiles.unshift(document);

        showNotification("Document uploaded successfully!", "success");

    });

    renderDocuments();

}


// 6. FORMAT FILE SIZE

function formatFileSize(bytes) {

    if (bytes < 1024) {

        return bytes + " Bytes";

    }

    return (bytes / 1024).toFixed(2) + " KB";

}


// 7. GET DOCUMENT ICON

function getFileIcon(type) {

    const icons = {

        pdf: "fa-file-pdf",

        docx: "fa-file-word",

        txt: "fa-file-lines",

        jpg: "fa-file-image",

        jpeg: "fa-file-image",

        png: "fa-file-image"

    };

    return icons[type] || "fa-file";

}


// 8. DISPLAY DOCUMENTS

function renderDocuments() {

    documentFeed.innerHTML = "";

    recentFiles.innerHTML = `

        <div class="story add-story"
        onclick="fileInput.click()">

            <div class="story-circle add-circle">

                <i class="fa-solid fa-plus"></i>

            </div>

            <p>Add New</p>

        </div>

    `;


    if (uploadedFiles.length === 0) {

        documentFeed.innerHTML = `

            <div class="empty-state">

                <i class="fa-regular fa-folder-open"></i>

                <h3>No Documents Yet</h3>

                <p>Your uploaded documents will appear here.</p>

            </div>

        `;

        return;

    }


    uploadedFiles.forEach((doc, index) => {

        createDocumentCard(doc);

        if (index < 8) {

            createRecentStory(doc);

        }

    });

}


// 9. CREATE DOCUMENT CARD

function createDocumentCard(doc) {

    const card = document.createElement("div");

    card.className = "document-card";


    card.innerHTML = `

        <div class="document-icon">

            <i class="fa-solid ${getFileIcon(doc.type)}"></i>

        </div>

        <h3>${escapeHTML(doc.name)}</h3>

        <p>${doc.size} • ${doc.type.toUpperCase()}</p>

        <div class="document-actions">

            <button class="view-btn">

                <i class="fa-solid fa-eye"></i> View

            </button>

            <button class="delete-btn">

                <i class="fa-solid fa-trash"></i>

            </button>

        </div>

    `;


    card.querySelector(".view-btn").addEventListener("click", () => {

        previewDocument(doc);

    });


    card.querySelector(".delete-btn").addEventListener("click", () => {

        deleteDocument(doc.id);

    });


    documentFeed.appendChild(card);

}


// 10. CREATE RECENT DOCUMENT STORY

function createRecentStory(doc) {

    const story = document.createElement("div");

    story.className = "story";


    story.innerHTML = `

        <div class="story-circle">

            <i class="fa-solid ${getFileIcon(doc.type)}"></i>

        </div>

        <p>${escapeHTML(doc.name.substring(0, 10))}</p>

    `;


    story.addEventListener("click", () => {

        previewDocument(doc);

    });


    recentFiles.appendChild(story);

}


// 11. PREVIEW DOCUMENT

function previewDocument(doc) {

    const previewURL = URL.createObjectURL(doc.file);

    if (["pdf", "jpg", "jpeg", "png", "txt"].includes(doc.type)) {

        const newTab = window.open(previewURL, "_blank");

        if (!newTab) {

            showNotification("Please allow pop-ups to preview files.", "error");

            URL.revokeObjectURL(previewURL);

            return;

        }

        // Release URL when preview tab closes

        newTab.addEventListener("pagehide", () => {

            URL.revokeObjectURL(previewURL);

        });

    } else {

        URL.revokeObjectURL(previewURL);

        showNotification("DOCX preview will be added during backend integration.", "info");

    }

}


// 12. DELETE DOCUMENT

function deleteDocument(id) {

    uploadedFiles = uploadedFiles.filter(doc => doc.id !== id);

    renderDocuments();

    showNotification("Document deleted successfully!", "success");

}


// 13. DRAG AND DROP EVENTS

dropArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    dropArea.classList.add("dragging");

});


dropArea.addEventListener("dragleave", () => {

    dropArea.classList.remove("dragging");

});


dropArea.addEventListener("drop", (event) => {

    event.preventDefault();

    dropArea.classList.remove("dragging");

    handleFiles(event.dataTransfer.files);

});


// 14. NOTIFICATION SYSTEM

function showNotification(message, type) {

    const notification = document.createElement("div");

    notification.className = `notification ${type}`;

    notification.textContent = message;

    document.body.appendChild(notification);


    setTimeout(() => {

        notification.remove();

    }, 3000);

}


// 15. PREVENT HTML INJECTION IN DOCUMENT NAMES

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, character => ({

        "&": "&amp;",

        "<": "&lt;",

        ">": "&gt;",

        '"': "&quot;",

        "'": "&#039;"

    })[character]);

}


// 16. INITIALIZE APPLICATION

renderDocuments();

console.log("DocuMind AI initialized successfully!");