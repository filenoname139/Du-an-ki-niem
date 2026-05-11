// ===== FIREBASE CONFIG =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
    getFirestore, collection, doc, getDoc, getDocs,
    setDoc, updateDoc, increment, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyANeTUjAC_TIzj5iTBZTTUvnBYOEnQ2CI4",
    authDomain: "ky-niem-lop-93.firebaseapp.com",
    projectId: "ky-niem-lop-93",
    storageBucket: "ky-niem-lop-93.firebasestorage.app",
    messagingSenderId: "881665140362",
    appId: "1:881665140362:web:f26bee053ab0da663c2f73"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
// ===== LIST STUDENT =======
const STUDENTS = [
    "Huỳnh Phước Sang",
    "Hồ Trương Thủy Như Ý",
    "Võ Ngọc Tường Linh",
    "Nguyễn Văn A",
    "Trần Thị B",
    "Lê Văn C",
    "Phạm Thị D",
    "Đỗ Văn E",
    "Bùi Thị F",
    "Hoàng Văn G",
    "Ngô Thị H",
    "Đinh Văn I",
    "Vũ Thị K",
    "Dương Văn L",
    "Lý Thị M",];
// ==== DANH HIEU =====
const AWARDS = [
    { id: "funniest", icon: "😂", label: "Hài hước nhất" },
    { id: "smartest", icon: "📚", label: "Học giỏi nhất" },
    { id: "handsome", icon: "😎", label: "Đẹp trai nhất" },
    { id: "prettiest", icon: "🌸", label: "Đẹp gái nhất" },
    { id: "kindest", icon: "💛", label: "Tốt bụng nhất" },
    { id: "sportiest", icon: "⚽", label: "Thể thao nhất" },
    { id: "sleepiest", icon: "😴", label: "Ngủ gật nhất" },
    { id: "loudest", icon: "📢", label: "Ồn ào nhất" },
];
// ===== DEVICE ID (lưu vào localStorage để giới hạn 1 lần vote) =====
function getDeviceId() {
    let id = localStorage.getItem("vote_device_id");
    if (!id) {
        id = "dev_" + Math.random().toString(36).slice(2) + Date.now();
        localStorage.setItem("vote_device_id", id);
    }
    return id;
}
const DEVICE_ID = getDeviceId();

// ===== TOAST =====
function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 3000);
}

// ===== LẤY VOTES TỪ FIRESTORE =====
async function fetchVotes() {
    // votes/{awardId} => { [studentName]: count }
    const result = {};
    for (const award of AWARDS) {
        const snap = await getDoc(doc(db, "votes", award.id));
        result[award.id] = snap.exists() ? snap.data() : {};
    }
    return result;
}

// ===== LẤY VOTES ĐÃ BỎ CỦA THIẾT BỊ NÀY =====
async function fetchMyVotes() {
    const snap = await getDoc(doc(db, "voter_records", DEVICE_ID));
    return snap.exists() ? snap.data() : {};
    // { funniest: "Nguyễn Văn A", smartest: "Trần Thị B", ... }
}

// ===== RENDER =====
let allVotes = {};
let myVotes = {};

async function init() {
    document.getElementById("loading").style.display = "flex";
    [allVotes, myVotes] = await Promise.all([fetchVotes(), fetchMyVotes()]);
    document.getElementById("loading").style.display = "none";
    renderAll();
}

function renderAll() {
    const container = document.getElementById("awards-container");
    container.innerHTML = "";

    AWARDS.forEach(award => {
        const votes = allVotes[award.id] || {};
        const myChoice = myVotes[award.id] || null;

        // Sort students by vote count
        const sorted = STUDENTS.map(name => ({
            name,
            count: votes[name] || 0
        })).sort((a, b) => b.count - a.count);

        const maxVotes = sorted[0]?.count || 0;

        const card = document.createElement("div");
        card.className = "award-card";
        card.innerHTML = `
      <div class="award-header">
        <span class="award-icon">${award.icon}</span>
        <div>
          <div class="award-label">${award.label}</div>
          ${myChoice
                ? `<div class="award-voted-badge">✅ Bạn đã vote: ${myChoice}</div>`
                : `<div class="award-hint">Chọn 1 người bạn muốn bình chọn</div>`}
        </div>
      </div>
      <div class="student-list" id="list-${award.id}">
        ${sorted.map(({ name, count }) => {
                    const pct = maxVotes ? Math.round(count / maxVotes * 100) : 0;
                    const isVoted = myChoice === name;
                    const hasVoted = !!myChoice;
                    return `
            <div class="student-row ${isVoted ? "is-voted" : ""} ${hasVoted && !isVoted ? "is-disabled" : ""}"
                 onclick="${hasVoted ? "" : `castVote('${award.id}','${name.replace(/'/g, "\\'")}', this)`}">
              <div class="student-info">
                <span class="student-name">${name}</span>
                <span class="vote-count">${count} vote${count !== 1 ? "s" : ""}</span>
              </div>
              <div class="vote-bar-wrap">
                <div class="vote-bar" style="width:${pct}%"></div>
              </div>
              ${isVoted ? '<span class="voted-mark">✅</span>' : (hasVoted ? "" : '<span class="vote-btn">Chọn</span>')}
            </div>`;
                }).join("")}
      </div>
    `;
        container.appendChild(card);
    });
}

// ===== VOTE =====
window.castVote = async function (awardId, studentName) {
    if (myVotes[awardId]) { toast("⚠️ Bạn đã vote danh hiệu này rồi!"); return; }

    try {
        // Ghi vote count vào votes/{awardId}
        const voteRef = doc(db, "votes", awardId);
        const snap = await getDoc(voteRef);
        if (snap.exists()) {
            await updateDoc(voteRef, { [studentName]: increment(1) });
        } else {
            await setDoc(voteRef, { [studentName]: 1 });
        }

        // Ghi lựa chọn của thiết bị này
        const recordRef = doc(db, "voter_records", DEVICE_ID);
        const rSnap = await getDoc(recordRef);
        if (rSnap.exists()) {
            await updateDoc(recordRef, { [awardId]: studentName, updatedAt: serverTimestamp() });
        } else {
            await setDoc(recordRef, { [awardId]: studentName, createdAt: serverTimestamp() });
        }

        // Cập nhật local state
        if (!allVotes[awardId]) allVotes[awardId] = {};
        allVotes[awardId][studentName] = (allVotes[awardId][studentName] || 0) + 1;
        myVotes[awardId] = studentName;

        toast(`🎉 Đã vote "${studentName}" cho danh hiệu ${AWARDS.find(a => a.id === awardId)?.label}!`);
        renderAll();
    } catch (e) {
        console.error(e);
        toast("❌ Lỗi: " + e.message);
    }
};

// ===== START =====
init();