interface AuthEntry {
  domain: string;
  username: string;
  password: string;
}

/**
 * 登録してよいドメインかどうかを検証する。
 * TLD のみ（例: "com"）や 1 ラベルだけの指定は不可。認証情報が意図しないサイトに
 * 送られないようにするため。
 */
function isValidDomain(domain: string): boolean {
  const trimmed = domain.trim();
  if (trimmed.length === 0) return false;
  if (trimmed === "localhost") return true;
  if (/^localhost:\d+$/.test(trimmed)) return true;
  return trimmed.includes(".") && trimmed.indexOf(".") > 0 && trimmed.indexOf(".") < trimmed.length - 1;
}

const form = document.getElementById("auth-form") as HTMLFormElement;
const domainInput = document.getElementById("domain") as HTMLInputElement;
const usernameInput = document.getElementById("username") as HTMLInputElement;
const passwordInput = document.getElementById("password") as HTMLInputElement;
const entryList = document.getElementById("entry-list") as HTMLUListElement;

function saveEntries(entries: AuthEntry[], callback: () => void): void {
  chrome.storage.local.set({ authEntries: entries }, callback);
}

function loadEntries(): void {
  chrome.storage.local.get("authEntries", (result) => {
    const entries: AuthEntry[] = result.authEntries ?? [];
    entryList.innerHTML = "";
    entries.forEach((entry, index) => renderEntry(entry, index));
  });
}

function renderEntry(entry: AuthEntry, index: number): void {
  const li = document.createElement("li");

  // --- Display mode ---
  const display = document.createElement("div");
  display.className = "entry-display";

  const info = document.createElement("div");
  info.className = "entry-info";

  const domain = document.createElement("div");
  domain.className = "entry-domain";
  domain.textContent = entry.domain;

  const userRow = document.createElement("div");
  userRow.className = "entry-masked-row";

  const userText = document.createElement("span");
  userText.className = "entry-masked-value";
  userText.textContent = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";

  const userToggle = document.createElement("button");
  userToggle.className = "toggle-mask";
  userToggle.textContent = "Show";
  userToggle.addEventListener("click", () => {
    const isHidden = userText.textContent !== entry.username;
    userText.textContent = isHidden ? entry.username : "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";
    userToggle.textContent = isHidden ? "Hide" : "Show";
  });

  userRow.appendChild(userText);
  userRow.appendChild(userToggle);

  const passwordRow = document.createElement("div");
  passwordRow.className = "entry-masked-row";

  const passwordText = document.createElement("span");
  passwordText.className = "entry-masked-value";
  passwordText.textContent = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";

  const passwordToggle = document.createElement("button");
  passwordToggle.className = "toggle-mask";
  passwordToggle.textContent = "Show";
  passwordToggle.addEventListener("click", () => {
    const isHidden = passwordText.textContent !== entry.password;
    passwordText.textContent = isHidden ? entry.password : "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";
    passwordToggle.textContent = isHidden ? "Hide" : "Show";
  });

  passwordRow.appendChild(passwordText);
  passwordRow.appendChild(passwordToggle);
  info.appendChild(domain);
  info.appendChild(userRow);
  info.appendChild(passwordRow);

  const actions = document.createElement("div");
  actions.className = "entry-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "edit";
  editBtn.textContent = "Edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete";
  deleteBtn.textContent = "Delete";

  const confirmBar = document.createElement("div");
  confirmBar.className = "confirm-bar hidden";

  const confirmMsg = document.createElement("span");
  confirmMsg.className = "confirm-msg";
  confirmMsg.textContent = "Delete?";

  const yesBtn = document.createElement("button");
  yesBtn.className = "confirm-yes";
  yesBtn.textContent = "Yes";
  yesBtn.addEventListener("click", () => deleteEntry(index));

  const noBtn = document.createElement("button");
  noBtn.className = "confirm-no";
  noBtn.textContent = "No";
  noBtn.addEventListener("click", () => {
    confirmBar.classList.add("hidden");
  });

  confirmBar.appendChild(confirmMsg);
  confirmBar.appendChild(yesBtn);
  confirmBar.appendChild(noBtn);

  deleteBtn.addEventListener("click", () => {
    confirmBar.classList.remove("hidden");
  });

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);
  display.appendChild(info);
  display.appendChild(actions);
  display.appendChild(confirmBar);

  // --- Edit mode ---
  const editForm = document.createElement("div");
  editForm.className = "entry-edit hidden";

  const editTitle = document.createElement("div");
  editTitle.className = "edit-title";
  editTitle.textContent = "Edit";

  const eDomain = document.createElement("input");
  eDomain.type = "text";
  eDomain.value = entry.domain;
  eDomain.placeholder = "Domain";

  const eUser = document.createElement("input");
  eUser.type = "text";
  eUser.value = entry.username;
  eUser.placeholder = "Username";

  const ePass = document.createElement("input");
  ePass.type = "password";
  ePass.value = entry.password;
  ePass.placeholder = "Password";

  const editActions = document.createElement("div");
  editActions.className = "edit-actions";

  const saveBtn = document.createElement("button");
  saveBtn.className = "save";
  saveBtn.textContent = "Save";
  saveBtn.addEventListener("click", () => {
    const domain = eDomain.value.trim();
    if (!isValidDomain(domain)) {
      alert(
        "ドメインは「example.com」のようにドットを含む形式か、localhost（例: localhost:3000）のみ登録できます。"
      );
      return;
    }
    updateEntry(index, {
      domain,
      username: eUser.value.trim(),
      password: ePass.value,
    });
  });

  const cancelBtn = document.createElement("button");
  cancelBtn.className = "cancel";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => {
    editForm.classList.add("hidden");
    display.classList.remove("hidden");
  });

  editActions.appendChild(saveBtn);
  editActions.appendChild(cancelBtn);
  editForm.appendChild(editTitle);
  editForm.appendChild(eDomain);
  editForm.appendChild(eUser);
  editForm.appendChild(ePass);
  editForm.appendChild(editActions);

  editBtn.addEventListener("click", () => {
    display.classList.add("hidden");
    editForm.classList.remove("hidden");
  });

  li.appendChild(display);
  li.appendChild(editForm);
  entryList.appendChild(li);
}

function updateEntry(index: number, entry: AuthEntry): void {
  chrome.storage.local.get("authEntries", (result) => {
    const entries: AuthEntry[] = result.authEntries ?? [];
    entries[index] = entry;
    saveEntries(entries, loadEntries);
  });
}

function deleteEntry(index: number): void {
  chrome.storage.local.get("authEntries", (result) => {
    const entries: AuthEntry[] = result.authEntries ?? [];
    entries.splice(index, 1);
    saveEntries(entries, loadEntries);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const domain = domainInput.value.trim();
  if (!isValidDomain(domain)) {
    alert(
      "ドメインは「example.com」のようにドットを含む形式か、localhost（例: localhost:3000）のみ登録できます。"
    );
    return;
  }
  const newEntry: AuthEntry = {
    domain,
    username: usernameInput.value.trim(),
    password: passwordInput.value,
  };
  chrome.storage.local.get("authEntries", (result) => {
    const entries: AuthEntry[] = result.authEntries ?? [];
    entries.push(newEntry);
    saveEntries(entries, () => {
      form.reset();
      loadEntries();
    });
  });
});

loadEntries();
