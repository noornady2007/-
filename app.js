const firebaseConfig = {
  apiKey: "AIzaSyDTEWXwxztTokNUB55q-taJC25zCQ8Gnk4",
  authDomain: "noor2026.firebaseapp.com",
  projectId: "noor2026",
  storageBucket: "noor2026.firebasestorage.app",
  messagingSenderId: "661151145928",
  appId: "1:661151145928:web:f46330b4f2dca7fa556afd",
  measurementId: "G-5EX8FGKRM8"
};

const SUPERVISOR = { email: "noornady00@gmail.com", password: "noornady2007" };
const SUBJECT_COUNT = 20;
const dbKey = "nour_nady_db_v1";

const i18n = {
  ar: {
    intro: "منصة تعليمية متخصصة لطلاب تربية عام المنيا - شعبة الرياضيات (أولى، ثانية، ثالثة، رابعة)",
    about: "تصميم وبرمجة: NOUR NADY - منصة سريعة بواجهة زجاجية فخمة (أسود، ذهبي، بنفسجي)",
    student: "الطالب", supervisor: "المشرف", signup: "إنشاء حساب طالب", login: "تسجيل دخول طالب",
    name: "اسم الطالب", phone: "رقم الهاتف", level: "الفرقة", pass: "كلمة السر", confirmPass: "تأكيد كلمة السر",
    submitSignup: "إرسال طلب إنشاء الحساب", studentLogin: "دخول الطالب",
    supLogin: "تسجيل دخول المشرف", supEmail: "إيميل المشرف", supPass: "كلمة السر",
    supEnter: "دخول لوحة المشرف", sent24: "تم إرسال الطلب للمشرف. المراجعة خلال 24 ساعة.",
    pending: "قيد المراجعة", approved: "مقبول", rejected: "مرفوض",
    logoutSup: "تسجيل خروج المشرف", logoutStd: "تسجيل خروج الطالب",
    requests: "طلبات الحسابات", students: "الطلاب", subjects: "المواد", courses: "الكورسات", files: "الملفات",
    manualExams: "امتحانات يدوية", aiExams: "امتحانات AI (Gemini)", allExams: "كل الامتحانات",
    studentPanel: "لوحة الطالب", comprehensive: "امتحانات شاملة", allfiles: "كل الملفات", assistant: "مساعد الطالب AI", settings: "الإعدادات والإحصائيات",
    invalid: "بيانات غير صحيحة", waitApprove: "حسابك قيد المراجعة من المشرف", rejectedMsg: "تم رفض الطلب، راجع المشرف",
    noData: "لا توجد بيانات حالياً"
  },
  en: {
    intro: "Specialized platform for Math students - Minya Faculty of Education (1st to 4th year)",
    about: "Designed and developed by NOUR NADY - fast glass UI with black/gold/purple identity",
    student: "Student", supervisor: "Supervisor", signup: "Student Sign Up", login: "Student Login",
    name: "Student Name", phone: "Phone Number", level: "Academic Year", pass: "Password", confirmPass: "Confirm Password",
    submitSignup: "Send account request", studentLogin: "Login as student",
    supLogin: "Supervisor Login", supEmail: "Supervisor Email", supPass: "Password",
    supEnter: "Enter Supervisor Dashboard", sent24: "Request sent to supervisor. Approval within 24 hours.",
    pending: "Pending", approved: "Approved", rejected: "Rejected",
    logoutSup: "Logout Supervisor", logoutStd: "Logout Student",
    requests: "Account Requests", students: "Students", subjects: "Subjects", courses: "Courses", files: "Files",
    manualExams: "Manual Exams", aiExams: "AI Exams (Gemini)", allExams: "All Exams",
    studentPanel: "Student Dashboard", comprehensive: "Comprehensive Exams", allfiles: "All Files", assistant: "Student AI Assistant", settings: "Settings & Stats",
    invalid: "Invalid credentials", waitApprove: "Your account is still pending supervisor approval", rejectedMsg: "Your request was rejected",
    noData: "No data available"
  }
};

let lang = "ar";
let state = loadState();
let currentStudent = null;

const firebaseApp = window.firebase?.initializeApp(firebaseConfig);
const cloudDb = window.firebase?.firestore?.();

bootstrap();

function initVisuals() {
  if (window.AOS) window.AOS.init({ duration: 550, once: true, easing: "ease-out" });
  if (window.tsParticles) {
    window.tsParticles.load("tsparticles", {
      fpsLimit: 60,
      background: { color: "transparent" },
      particles: {
        color: { value: ["#d4af37", "#7b2ff7", "#ffffff"] },
        links: { enable: true, color: "#7b2ff7", opacity: 0.14, distance: 130 },
        move: { enable: true, speed: 0.7 },
        number: { value: 45 },
        opacity: { value: 0.3 },
        shape: { type: ["circle", "triangle"] },
        size: { value: { min: 1, max: 3 } }
      },
      detectRetina: true
    });
  }
}

function loadState() {
  const raw = localStorage.getItem(dbKey);
  if (raw) return JSON.parse(raw);
  const subjects = Array.from({ length: SUBJECT_COUNT }, (_, i) => ({ id: uid(), name: `${i + 1}. المادة ${i + 1}` }));
  return { requests: [], students: [], subjects, courses: [], files: [], exams: [], results: [] };
}

function saveState() {
  localStorage.setItem(dbKey, JSON.stringify(state));
  syncCloud();
}

async function syncCloud() {
  if (!cloudDb) return;
  try {
    await cloudDb.collection("platform").doc("state").set(state);
  } catch (_) {}
}

async function bootstrap() {
  if (cloudDb) {
    try {
      const snap = await cloudDb.collection("platform").doc("state").get();
      if (snap.exists) {
        state = snap.data();
        localStorage.setItem(dbKey, JSON.stringify(state));
      } else {
        saveState();
      }
    } catch (_) {}
  }

  bindUI();
  initVisuals();
  applyLang();
  renderAdminSection("requests");
  renderStudentSection("subjects");
}

function bindUI() {
  document.querySelectorAll(".lang-btn").forEach(btn => btn.onclick = () => {
    lang = btn.dataset.lang;
    document.querySelectorAll(".lang-btn").forEach(b => b.classList.toggle("active", b === btn));
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    applyLang();
  });

  document.querySelectorAll(".tab-btn").forEach(btn => btn.onclick = () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    document.getElementById(btn.dataset.tab).classList.add("active");
  });

  document.getElementById("student-signup-form").onsubmit = onStudentSignup;
  document.getElementById("student-login-form").onsubmit = onStudentLogin;
  document.getElementById("supervisor-login-form").onsubmit = onSupervisorLogin;

  document.querySelectorAll("[data-admin]").forEach(btn => btn.onclick = () => renderAdminSection(btn.dataset.admin));
  document.querySelectorAll("[data-student]").forEach(btn => btn.onclick = () => renderStudentSection(btn.dataset.student));

  document.getElementById("logout-supervisor").onclick = () => {
    document.getElementById("supervisor-dashboard").classList.add("hidden");
    document.getElementById("auth-panel").classList.remove("hidden");
  };
  document.getElementById("logout-student").onclick = () => {
    currentStudent = null;
    document.getElementById("student-dashboard").classList.add("hidden");
    document.getElementById("auth-panel").classList.remove("hidden");
  };

  const levels = ["First Year", "Second Year", "Third Year", "Fourth Year"];
  document.getElementById("student-level").innerHTML = levels.map(l => `<option>${l}</option>`).join("");
}

function applyLang() {
  const t = i18n[lang];
  const map = {
    "platform-intro": t.intro, "platform-about": t.about,
    "student-tab-label": t.student, "supervisor-tab-label": t.supervisor,
    "signup-title": t.signup, "login-title": t.login,
    "supervisor-login-title": t.supLogin, "signup-btn": t.submitSignup, "login-btn": t.studentLogin,
    "supervisor-login-btn": t.supEnter, "student-panel-title": t.studentPanel,
    "logout-supervisor": t.logoutSup, "logout-student": t.logoutStd
  };
  Object.entries(map).forEach(([id, txt]) => document.getElementById(id).textContent = txt);

  document.getElementById("student-name").placeholder = t.name;
  document.getElementById("student-phone").placeholder = t.phone;
  document.getElementById("student-password").placeholder = t.pass;
  document.getElementById("student-confirm-password").placeholder = t.confirmPass;
  document.getElementById("student-login-phone").placeholder = t.phone;
  document.getElementById("student-login-password").placeholder = t.pass;
  document.getElementById("supervisor-email").placeholder = t.supEmail;
  document.getElementById("supervisor-password").placeholder = t.supPass;

  const adminNames = [t.requests, t.students, t.subjects, t.courses, t.files, t.manualExams, t.aiExams, t.allExams];
  document.querySelectorAll("[data-admin]").forEach((btn, i) => btn.textContent = adminNames[i]);
  const studentNames = [t.subjects, t.comprehensive, t.allfiles, t.assistant, t.settings];
  document.querySelectorAll("[data-student]").forEach((btn, i) => btn.textContent = studentNames[i]);
}

function setMsg(msg) { document.getElementById("auth-message").textContent = msg; }

function onStudentSignup(e) {
  e.preventDefault();
  const name = v("student-name"), phone = v("student-phone"), level = v("student-level"), password = v("student-password"), confirm = v("student-confirm-password");
  if (password !== confirm) return setMsg("Passwords do not match");
  if (state.requests.some(r => r.phone === phone) || state.students.some(s => s.phone === phone)) return setMsg("Phone already exists");
  state.requests.push({ id: uid(), name, phone, level, password, status: "pending", at: Date.now() });
  saveState();
  e.target.reset();
  setMsg(i18n[lang].sent24);
  renderAdminSection("requests");
}

function onStudentLogin(e) {
  e.preventDefault();
  const phone = v("student-login-phone");
  const password = v("student-login-password");
  const req = state.requests.find(r => r.phone === phone && r.password === password);
  if (req && req.status === "pending") return setMsg(i18n[lang].waitApprove);
  if (req && req.status === "rejected") return setMsg(i18n[lang].rejectedMsg);

  const student = state.students.find(s => s.phone === phone && s.password === password);
  if (!student) return setMsg(i18n[lang].invalid);

  currentStudent = student;
  setMsg("");
  document.getElementById("auth-panel").classList.add("hidden");
  document.getElementById("student-dashboard").classList.remove("hidden");
  renderStudentSection("subjects");
}

function onSupervisorLogin(e) {
  e.preventDefault();
  const email = v("supervisor-email");
  const password = v("supervisor-password");
  if (email !== SUPERVISOR.email || password !== SUPERVISOR.password) return setMsg(i18n[lang].invalid);
  document.getElementById("auth-panel").classList.add("hidden");
  document.getElementById("supervisor-dashboard").classList.remove("hidden");
  renderAdminSection("requests");
}

function renderAdminSection(section) {
  const el = document.getElementById("supervisor-content");
  if (!el) return;
  if (section === "requests") {
    el.innerHTML = `<h3>${i18n[lang].requests}</h3>` + (state.requests.length ? state.requests.map(r => `
      <div class="card"><b>${r.name}</b> - ${r.phone} - ${r.level} - ${r.status}
      <div><button onclick="window.approveReq('${r.id}')">قبول</button><button onclick="window.rejectReq('${r.id}')">رفض</button></div></div>`).join("") : `<p>${i18n[lang].noData}</p>`);
  }
  if (section === "students") {
    el.innerHTML = `<h3>${i18n[lang].students}</h3>` + (state.students.length ? state.students.map(s => `<div class='card'>${s.name} | ${s.phone} | ${s.level} <button onclick="window.deleteStudent('${s.id}')">حذف</button></div>`).join("") : `<p>${i18n[lang].noData}</p>`);
  }
  if (section === "subjects") {
    el.innerHTML = `<h3>${i18n[lang].subjects}</h3><div class='card-grid'>${state.subjects.map(s => `<div class='card'><input value="${escapeHtml(s.name)}" onchange="window.renameSubject('${s.id}', this.value)"/></div>`).join("")}</div>`;
  }
  if (section === "courses") {
    el.innerHTML = `<h3>${i18n[lang].courses}</h3>
    <form id='add-course' class='stack card'>
      <input id='course-title' placeholder='عنوان الدرس / Lesson title' required />
      <textarea id='course-desc' placeholder='وصف / Description'></textarea>
      <input id='course-link' placeholder='YouTube link' required />
      <select id='course-subject'>${state.subjects.map(s => `<option value='${s.id}'>${s.name}</option>`).join("")}</select>
      <label><input type='checkbox' id='course-comprehensive'/> امتحان شامل / Comprehensive</label>
      <button class='btn-primary'>إضافة</button>
    </form>
    <div class='card-grid'>${state.courses.map(c => `<div class='card'>${c.title}<br/><small>${subjectName(c.subjectId)}</small><br/><button onclick="window.delCourse('${c.id}')">حذف</button></div>`).join("")}</div>`;
    document.getElementById("add-course").onsubmit = ev => {
      ev.preventDefault();
      state.courses.push({ id: uid(), title: v("course-title"), desc: v("course-desc"), link: v("course-link"), subjectId: v("course-subject"), comprehensive: document.getElementById("course-comprehensive").checked });
      saveState();
      renderAdminSection("courses");
    };
  }
  if (section === "files") {
    el.innerHTML = `<h3>${i18n[lang].files}</h3>
    <form id='add-file' class='stack card'>
      <input id='file-title' placeholder='اسم الملف' required />
      <select id='file-subject'>${state.subjects.map(s => `<option value='${s.id}'>${s.name}</option>`).join("")}</select>
      <input id='file-link' placeholder='Google Drive Link' />
      <input id='file-upload' type='file' />
      <button class='btn-primary'>إضافة ملف</button>
    </form>
    <div class='card-grid'>${state.files.map(f => `<div class='card'>${f.title}<br/><small>${subjectName(f.subjectId)}</small><br/><button onclick="window.delFile('${f.id}')">حذف</button></div>`).join("")}</div>`;
    document.getElementById("add-file").onsubmit = async ev => {
      ev.preventDefault();
      const file = document.getElementById("file-upload").files[0];
      const rec = { id: uid(), title: v("file-title"), subjectId: v("file-subject"), link: v("file-link") || "", fileName: file?.name || "" };
      if (file && window.firebase?.storage) {
        const ref = window.firebase.storage().ref(`uploads/${Date.now()}_${file.name}`);
        await ref.put(file);
        rec.link = await ref.getDownloadURL();
      }
      state.files.push(rec);
      saveState();
      renderAdminSection("files");
    };
  }
  if (section === "manual-exams") {
    el.innerHTML = `<h3>${i18n[lang].manualExams}</h3>
    <form id='add-exam' class='stack card'>
      <input id='exam-title' placeholder='اسم الامتحان' required />
      <select id='exam-subject'>${state.subjects.map(s => `<option value='${s.id}'>${s.name}</option>`).join("")}</select>
      <label><input type='checkbox' id='exam-comprehensive'/> شامل</label>
      <textarea id='exam-questions' placeholder='JSON questions: [{"type":"mcq|tf|essay","q":"...","choices":[""],"answer":"...","explain":"..."}]' required></textarea>
      <button class='btn-primary'>حفظ الامتحان</button>
    </form>`;
    document.getElementById("add-exam").onsubmit = ev => {
      ev.preventDefault();
      let questions;
      try { questions = JSON.parse(v("exam-questions")); } catch { return alert("Invalid JSON"); }
      state.exams.push({ id: uid(), title: v("exam-title"), subjectId: v("exam-subject"), questions, comprehensive: document.getElementById("exam-comprehensive").checked, source: "manual" });
      saveState();
      renderAdminSection("all-exams");
    };
  }
  if (section === "ai-exams") {
    el.innerHTML = `<h3>${i18n[lang].aiExams}</h3>
      <div class='card stack'>
        <input id='gemini-key' placeholder='Gemini API Key' />
        <textarea id='source-text' placeholder='الصق نص الملف أو محتواه'></textarea>
        <div class='card-grid'>
          <input id='mcq-count' type='number' min='0' value='5' placeholder='MCQ count'/>
          <input id='tf-count' type='number' min='0' value='3' placeholder='T/F count'/>
          <input id='essay-count' type='number' min='0' value='2' placeholder='Essay count'/>
        </div>
        <select id='ai-subject'>${state.subjects.map(s => `<option value='${s.id}'>${s.name}</option>`).join("")}</select>
        <input id='ai-title' placeholder='اسم الامتحان الناتج' />
        <button id='run-gemini' class='btn-primary'>توليد الامتحان</button>
        <pre id='ai-output'></pre>
      </div>`;
    document.getElementById("run-gemini").onclick = runGeminiExam;
  }
  if (section === "all-exams") {
    el.innerHTML = `<h3>${i18n[lang].allExams}</h3>` + (state.exams.length ? state.exams.map(ex => `<div class='card'>${ex.title} - ${subjectName(ex.subjectId)} - ${ex.source || "manual"} <button onclick="window.delExam('${ex.id}')">حذف</button></div>`).join("") : `<p>${i18n[lang].noData}</p>`);
  }
}

async function runGeminiExam() {
  const key = v("gemini-key").trim();
  const prompt = `Generate JSON only with array named questions. Use counts: mcq=${v("mcq-count")}, tf=${v("tf-count")}, essay=${v("essay-count")}. Each question has: type,q,choices(optional),answer,explain. Source text:\n${v("source-text")}`;
  if (!key) return alert("Add Gemini API key");
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  document.getElementById("ai-output").textContent = text;
  const clean = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);
  const questions = parsed.questions || parsed;
  state.exams.push({ id: uid(), title: v("ai-title") || "AI Exam", subjectId: v("ai-subject"), questions, comprehensive: false, source: "gemini" });
  saveState();
  renderAdminSection("all-exams");
}

function renderStudentSection(section) {
  const el = document.getElementById("student-content");
  if (!el || !currentStudent) return;

  if (section === "subjects") {
    el.innerHTML = `<h3>${i18n[lang].subjects}</h3><div class='card-grid'>${state.subjects.map(s => `
      <div class='card'>
        <h4>${s.name}</h4>
        <button onclick="window.viewSubject('${s.id}')">عرض المحتوى</button>
      </div>`).join("")}</div><div id='subject-view'></div>`;
  }
  if (section === "comprehensive") {
    const list = state.exams.filter(e => e.comprehensive);
    el.innerHTML = `<h3>${i18n[lang].comprehensive}</h3>` + (list.length ? list.map(e => `<div class='card'>${e.title}<button onclick="window.startExam('${e.id}')">بدء</button></div>`).join("") : `<p>${i18n[lang].noData}</p>`);
  }
  if (section === "allfiles") {
    el.innerHTML = `<h3>${i18n[lang].allfiles}</h3><div class='card-grid'>${state.files.map(f => `<div class='card'>${f.title}<br/>${subjectName(f.subjectId)}<br/><a href='${f.link}' target='_blank'>فتح الملف</a></div>`).join("")}</div>`;
  }
  if (section === "assistant") {
    el.innerHTML = `<h3>${i18n[lang].assistant}</h3>
      <div class='card stack'>
        <input id='assist-key' placeholder='Gemini API Key' />
        <textarea id='assist-prompt' placeholder='اكتب السؤال أو اطلب شرح درس'></textarea>
        <input id='assist-image' type='file' accept='image/*' />
        <button id='ask-assistant' class='btn-primary'>إرسال</button>
        <pre id='assist-output'></pre>
      </div>`;
    document.getElementById("ask-assistant").onclick = runStudentAssistant;
  }
  if (section === "settings") {
    const myResults = state.results.filter(r => r.studentId === currentStudent.id);
    const avg = myResults.length ? Math.round(myResults.reduce((a, b) => a + b.score, 0) / myResults.length) : 0;
    el.innerHTML = `<h3>${i18n[lang].settings}</h3>
    <div class='stats'>
      <div class='stat-pill'>${currentStudent.name}</div>
      <div class='stat-pill'>${currentStudent.level}</div>
      <div class='stat-pill'>Exams: ${myResults.length}</div>
      <div class='stat-pill'>Average: ${avg}%</div>
    </div>`;
  }
}

async function runStudentAssistant() {
  const key = v("assist-key").trim();
  const prompt = v("assist-prompt");
  if (!key) return alert("Add Gemini API key");
  const file = document.getElementById("assist-image").files[0];
  let parts = [{ text: prompt }];
  if (file) {
    const base64 = await toBase64(file);
    parts.push({ inline_data: { mime_type: file.type, data: base64.split(",")[1] } });
  }
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts }] })
  });
  const data = await res.json();
  document.getElementById("assist-output").textContent = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
}

window.viewSubject = function (subjectId) {
  const courses = state.courses.filter(c => c.subjectId === subjectId);
  const exams = state.exams.filter(e => e.subjectId === subjectId);
  const files = state.files.filter(f => f.subjectId === subjectId);
  document.getElementById("subject-view").innerHTML = `
    <h4>${subjectName(subjectId)}</h4>
    <div class='card-grid'>${courses.map(c => `<div class='card course-video'><b>${c.title}</b><p>${c.desc || ""}</p>${youtubeEmbed(c.link)}<a href='${c.link}' target='_blank'>فتح في يوتيوب</a></div>`).join("")}</div>
    <h4>الامتحانات</h4>
    ${exams.map(e => `<div class='card'>${e.title}<button onclick="window.startExam('${e.id}')">بدء</button></div>`).join("") || `<p>${i18n[lang].noData}</p>`}
    <h4>الملفات</h4>
    ${files.map(f => `<div class='card'><a href='${f.link}' target='_blank'>${f.title}</a></div>`).join("") || `<p>${i18n[lang].noData}</p>`}
  `;
};

window.startExam = function (examId) {
  const ex = state.exams.find(e => e.id === examId);
  if (!ex) return;
  const answers = [];
  const html = ex.questions.map((q, idx) => {
    if (q.type === "mcq") {
      return `<div class='qa'><b>Q${idx + 1}: ${q.q}</b>${(q.choices || []).map(c => `<label><input type='radio' name='q${idx}' value='${escapeHtml(c)}'/> ${c}</label><br/>`).join("")}</div>`;
    }
    return `<div class='qa'><b>Q${idx + 1}: ${q.q} (${q.type})</b><input id='q${idx}' /></div>`;
  }).join("");

  document.getElementById("student-content").innerHTML = `<h3>${ex.title}</h3>${html}<button id='finish-exam' class='btn-primary'>إنهاء الامتحان</button><div id='exam-feedback'></div>`;
  document.getElementById("finish-exam").onclick = () => {
    let score = 0;
    const feedback = ex.questions.map((q, idx) => {
      let val = "";
      if (q.type === "mcq") {
        val = document.querySelector(`input[name='q${idx}']:checked`)?.value || "";
      } else {
        val = document.getElementById(`q${idx}`)?.value || "";
      }
      const ok = normalize(val) === normalize(q.answer);
      if (ok) score++;
      answers.push({ q: q.q, student: val, answer: q.answer, explain: q.explain, correct: ok });
      return `<div class='qa'><b>${q.q}</b><br/>إجابتك: ${val || "-"}<br/>الصحيح: ${q.answer}<br/>التفسير: ${q.explain || "-"}<br/>${ok ? "✅" : "❌"}</div>`;
    }).join("");
    const percent = Math.round((score / ex.questions.length) * 100);
    state.results.push({ id: uid(), studentId: currentStudent.id, examId: ex.id, score: percent, at: Date.now() });
    saveState();
    document.getElementById("exam-feedback").innerHTML = `${feedback}<h4>النتيجة النهائية: ${percent}%</h4>`;
  };
};

window.approveReq = function (id) {
  const req = state.requests.find(r => r.id === id);
  if (!req) return;
  req.status = "approved";
  state.students.push({ id: uid(), name: req.name, phone: req.phone, level: req.level, password: req.password });
  saveState();
  renderAdminSection("requests");
};

window.rejectReq = function (id) {
  const req = state.requests.find(r => r.id === id);
  if (!req) return;
  req.status = "rejected";
  saveState();
  renderAdminSection("requests");
};

window.deleteStudent = function (id) {
  state.students = state.students.filter(s => s.id !== id);
  saveState();
  renderAdminSection("students");
};
window.renameSubject = function (id, name) { const s = state.subjects.find(x => x.id === id); if (s) { s.name = name; saveState(); } };
window.delCourse = function (id) { state.courses = state.courses.filter(c => c.id !== id); saveState(); renderAdminSection("courses"); };
window.delFile = function (id) { state.files = state.files.filter(f => f.id !== id); saveState(); renderAdminSection("files"); };
window.delExam = function (id) { state.exams = state.exams.filter(e => e.id !== id); saveState(); renderAdminSection("all-exams"); };

function v(id) { return document.getElementById(id).value.trim(); }
function uid() { return Math.random().toString(36).slice(2, 11); }
function subjectName(id) { return state.subjects.find(s => s.id === id)?.name || "-"; }
function normalize(s) { return (s || "").toString().trim().toLowerCase(); }
function youtubeEmbed(link) {
  const m = link.match(/(?:v=|youtu\.be\/)([\w-]{6,})/);
  if (!m) return "";
  return `<iframe src='https://www.youtube.com/embed/${m[1]}' allowfullscreen></iframe>`;
}
function escapeHtml(str = "") { return str.replace(/[&<>\"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
function toBase64(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); }
