import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";

import {
	getFirestore,
	collection,
	getDocs,
	addDoc,
	updateDoc,
	deleteDoc,
	doc,
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
	apiKey: "AIzaSyB-tC5pgaY4mEkSFVpMX0tYN5eqbuJ3qUU",

	authDomain: "my-startpage-86ec3.firebaseapp.com",

	projectId: "my-startpage-86ec3",

	storageBucket: "my-startpage-86ec3.firebasestorage.app",

	messagingSenderId: "547294760108",

	appId: "1:547294760108:web:4e5de592b8c49e0dd4a309",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const bookmarksRef = collection(db, "bookmarks");

//pop ups
function showPopup(popupId) {
	document.getElementById(popupId).style.display = "flex";
}

function closePopup(popupId) {
	document.getElementById(popupId).style.display = "none";
}

// Required so HTML onclick="showPopup(...)" works with <script type="module">
window.showPopup = showPopup;
window.closePopup = closePopup;

window.addEventListener("click", function (event) {
	let popups = document.querySelectorAll(".popup");
	popups.forEach((popup) => {
		if (event.target === popup) {
			popup.style.display = "none";
		}
	});
});

// greetings and facts generator
const greetings = [
	"Hello,",
	"Hi,",
	"Welcome back,",
	"Nice day,",
	"Hey there,",
	"Good to see you,",
];

function setRandomGreeting() {
	const greetingEl = document.getElementById("greeting");
	if (!greetingEl) return;

	const randomIndex = Math.floor(Math.random() * greetings.length);
	greetingEl.textContent = greetings[randomIndex];
}

async function setRandomFact() {
	const faqEl = document.getElementById("faq");
	if (!faqEl) return;

	try {
		const response = await fetch("fact.json");
		const facts = await response.json();

		// Keep only short facts (adjust 100 to whatever character limit fits your layout best)
		const shortFacts = facts.filter((item) => item.fact.length <= 100);

		const randomIndex = Math.floor(Math.random() * shortFacts.length);
		faqEl.textContent = shortFacts[randomIndex].fact;
	} catch (error) {
		console.error("Failed to load facts.json:", error);
	}
}

//faces and shapes and bookmark
const SHAPE_FILES = {
	star: "pics/star.svg",
	circle: "pics/circle.svg",
	square: "pics/square.svg",
	diamond: "pics/diamond.svg",
	flower: "pics/flower.svg",
	polygon: "pics/Polygon.svg",
};

const FACE_FILES = {
	ok: "pics/ok.svg",
	smiley: "pics/smiley.svg",
	sad: "pics/sad.svg",
	relaxed: "pics/relaxed.svg",
	stressed: "pics/stressed.svg",
	wink: "pics/wink.svg",
};

const COLOR_HEX = {
	pink: "#f49aa2",
	blue: "#89b7c2",
	green: "#a8bf8a",
	yellow: "#fccd86",
};

let currentMode = localStorage.getItem("activeMode") || "uni";
let allBookmarks = JSON.parse(localStorage.getItem("myBookmarks")) || [];
let draft = { shape: null, face: "smiley", color: "pink" }; //place holder
let activeModal = "add";
let editingId = null;

//modes
function initModes() {
	const modeElements = document.querySelectorAll(".modes");

	modeElements.forEach((el) => {
		const modeName = el.textContent.trim().toLowerCase();
		if (modeName === currentMode) el.classList.add("active-mode");

		el.addEventListener("click", () => {
			currentMode = modeName;
			localStorage.setItem("activeMode", currentMode);

			modeElements.forEach((m) => m.classList.remove("active-mode"));
			el.classList.add("active-mode");

			renderBookmarks();
		});
	});
}

//bookmark
function updateShapePreview() {
	if (!draft.shape) return; // stays hidden until you actually pick a shape

	const btnId = activeModal === "edit" ? "shapess-edit" : "shapess";
	const shapeBtn = document.getElementById(btnId);

	shapeBtn.style.backgroundImage = "none";
	shapeBtn.innerHTML = `
		<div style="
			width: 65%; height: 65%; margin: auto;
			background-color: ${COLOR_HEX[draft.color]};
			-webkit-mask-image: url('${SHAPE_FILES[draft.shape]}');
			mask-image: url('${SHAPE_FILES[draft.shape]}');
			-webkit-mask-size: contain; mask-size: contain;
			-webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
			-webkit-mask-position: center; mask-position: center;
		"></div>`;
}

function updateFacePreview() {
	const btnId = activeModal === "edit" ? "facess-edit" : "facess";
	const faceBtn = document.getElementById(btnId);

	faceBtn.style.backgroundImage = `url(${FACE_FILES[draft.face]})`;
	faceBtn.style.backgroundSize = "65%";
}

function updateColorPreview() {
	const btnId = activeModal === "edit" ? "color-butt-edit" : "color-butt";
	document.getElementById(btnId).style.backgroundColor = COLOR_HEX[draft.color];
}

function initOptionPickers() {
	document.querySelectorAll(".shps-options").forEach((btn) => {
		btn.addEventListener("click", () => {
			draft.shape = btn.id;
			document
				.querySelectorAll(".shps-options")
				.forEach((b) => b.classList.remove("selected-option"));
			btn.classList.add("selected-option");

			updateShapePreview();
			closePopup("shapes");
		});
	});

	document.querySelectorAll(".fcs-options").forEach((btn) => {
		btn.addEventListener("click", () => {
			draft.face = btn.id;
			document
				.querySelectorAll(".fcs-options")
				.forEach((b) => b.classList.remove("selected-option"));
			btn.classList.add("selected-option");

			updateFacePreview();
			closePopup("faces");
		});
	});

	document.querySelectorAll(".clr-options").forEach((btn) => {
		btn.addEventListener("click", () => {
			draft.color = btn.id;
			document
				.querySelectorAll(".clr-options")
				.forEach((b) => b.classList.remove("selected-option"));
			btn.classList.add("selected-option");

			updateColorPreview();
			updateShapePreview(); // only updates if a shape was already picked
			closePopup("colors");
		});
	});
}

function openAddModal() {
	activeModal = "add";
	editingId = null;
	draft = { shape: null, face: "smiley", color: "pink" };

	document.getElementById("name").value = "";
	document.getElementById("url").value = "";

	const shapeBtn = document.getElementById("shapess");
	shapeBtn.innerHTML = "";
	shapeBtn.style.backgroundImage = "url(pics/shapes.svg)";
	shapeBtn.style.backgroundSize = "cover";

	const faceBtn = document.getElementById("facess");
	faceBtn.style.backgroundImage = "url(pics/faces.svg)";
	faceBtn.style.backgroundSize = "cover";

	document.getElementById("color-butt").style.backgroundColor = "white";
	document
		.querySelectorAll(".selected-option")
		.forEach((el) => el.classList.remove("selected-option"));
}

function openEditModal(bookmark) {
	activeModal = "edit";
	editingId = bookmark.id;
	draft = { shape: bookmark.shape, face: bookmark.face, color: bookmark.color };

	document.getElementById("name-edit").value = bookmark.name;
	document.getElementById("url-edit").value = bookmark.url;

	document
		.querySelectorAll(".selected-option")
		.forEach((el) => el.classList.remove("selected-option"));
	document.getElementById(bookmark.shape)?.classList.add("selected-option");
	document.getElementById(bookmark.face)?.classList.add("selected-option");
	document.getElementById(bookmark.color)?.classList.add("selected-option");

	updateShapePreview();
	updateFacePreview();
	updateColorPreview();

	showPopup("edit");
}

async function loadBookmarksFromFirebase() {
	try {
		const snapshot = await getDocs(bookmarksRef);
		allBookmarks = snapshot.docs.map((docSnap) => ({
			id: docSnap.id,
			...docSnap.data(),
		}));
		localStorage.setItem("myBookmarks", JSON.stringify(allBookmarks));
		renderBookmarks();
	} catch (error) {
		console.error("Failed to load bookmarks from Firebase:", error);
	}
}

async function handleAddBookmark() {
	const name = document.getElementById("name").value.trim();
	let url = document.getElementById("url").value.trim();

	if (!name || !url) return alert("Please enter both a name and a URL!");
	if (!url.startsWith("http://") && !url.startsWith("https://"))
		url = "https://" + url;

	const newBookmark = {
		name,
		url,
		shape: draft.shape || "circle",
		face: draft.face,
		color: draft.color,
		mode: currentMode,
	};

	try {
		const docRef = await addDoc(bookmarksRef, newBookmark);
		allBookmarks.push({ id: docRef.id, ...newBookmark });
		localStorage.setItem("myBookmarks", JSON.stringify(allBookmarks));

		renderBookmarks();
		openAddModal();
		closePopup("add");
	} catch (error) {
		console.error("Failed to add bookmark to Firebase:", error);
		alert("Could not save bookmark—check your Firestore rules in the console!");
	}
}

async function handleEditBookmark() {
	if (!editingId) return;

	const name = document.getElementById("name-edit").value.trim();
	let url = document.getElementById("url-edit").value.trim();

	if (!name || !url) return alert("Please enter both a name and a URL!");
	if (!url.startsWith("http://") && !url.startsWith("https://"))
		url = "https://" + url;

	const current = allBookmarks.find((b) => b.id === editingId);
	const updatedData = {
		name,
		url,
		shape: draft.shape || current.shape,
		face: draft.face,
		color: draft.color,
	};

	try {
		await updateDoc(doc(db, "bookmarks", editingId), updatedData);
		allBookmarks = allBookmarks.map((b) =>
			b.id === editingId ? { ...b, ...updatedData } : b,
		);
		localStorage.setItem("myBookmarks", JSON.stringify(allBookmarks));

		renderBookmarks();
		editingId = null;
		closePopup("edit");
	} catch (error) {
		console.error("Failed to update bookmark in Firebase:", error);
	}
}

async function handleDeleteBookmark() {
	if (!editingId) return;

	try {
		await deleteDoc(doc(db, "bookmarks", editingId));
		allBookmarks = allBookmarks.filter((b) => b.id !== editingId);
		localStorage.setItem("myBookmarks", JSON.stringify(allBookmarks));

		renderBookmarks();
		editingId = null;
		closePopup("edit");
	} catch (error) {
		console.error("Failed to delete bookmark from Firebase:", error);
	}
}

function renderBookmarks() {
	const container = document.getElementById("lower-section");
	const addTrigger = document.getElementById("add-trigger");

	container.querySelectorAll(".bookmark-item").forEach((el) => el.remove());

	const filtered = allBookmarks.filter((b) => b.mode === currentMode);

	filtered.forEach((b) => {
		const link = document.createElement("a");
		link.className = "bookmark-item";
		link.href = b.url;

		link.innerHTML = `
			<div class="bookmark-visual">
				<div class="bookmark-shape" style="
					background-color: ${COLOR_HEX[b.color]};
					-webkit-mask-image: url('${SHAPE_FILES[b.shape]}');
					mask-image: url('${SHAPE_FILES[b.shape]}');
				"></div>
				<img class="bookmark-face" src="${FACE_FILES[b.face]}" alt="" />
			</div>
			<span class="bookmark-label">${b.name}</span>
		`;

		const editBtn = document.createElement("button");
		editBtn.className = "edit-bookmark";
		editBtn.textContent = "✎";
		editBtn.title = "Edit bookmark";
		editBtn.addEventListener("click", (e) => {
			e.preventDefault();
			e.stopPropagation();
			openEditModal(b);
		});

		link.appendChild(editBtn);
		container.insertBefore(link, addTrigger);
	});
}

document.addEventListener("DOMContentLoaded", () => {
	setRandomGreeting();
	setRandomFact();
	initModes();
	initOptionPickers();
	renderBookmarks();
	loadBookmarksFromFirebase();

	document
		.getElementById("add-trigger")
		.addEventListener("click", openAddModal);
	document
		.getElementById("add-butt")
		.addEventListener("click", handleAddBookmark);
	document
		.getElementById("edit-butt")
		.addEventListener("click", handleEditBookmark);
	document
		.getElementById("delete-butt")
		.addEventListener("click", handleDeleteBookmark);
});
