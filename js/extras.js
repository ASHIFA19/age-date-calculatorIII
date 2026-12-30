// DARK MODE AND SAVED BIRTHDAYS

const THEME_KEY = "age:theme";
const LIST_KEY = "age:birthdays";

function readStore(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (error) {
        return fallback;
    }
}

function writeStore(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Unable to save:", error);
    }
}

// THEME

const themeBtn = document.getElementById("themeBtn");

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeBtn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

applyTheme(readStore(THEME_KEY, "light"));

themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    writeStore(THEME_KEY, next);
});

// BIRTHDAYS

let birthdays = readStore(LIST_KEY, []);

const nameInput = document.getElementById("personName");
const personDob = document.getElementById("personDob");
const list = document.getElementById("birthdayList");

function renderBirthdays() {
    list.textContent = "";

    birthdays
        .map((person, index) => ({
            ...person,
            index,
            next: getNextBirthday(parseDate(person.dob))
        }))
        .sort((a, b) => a.next.daysRemaining - b.next.daysRemaining)
        .forEach(person => {
            const item = document.createElement("li");
            const text = document.createElement("span");
            const remove = document.createElement("button");

            const when = person.next.daysRemaining === 0
                ? "Today!"
                : person.next.daysRemaining + " days";

            text.textContent =
                `${person.name} (${formatDate(parseDate(person.dob))}): ${when}`;

            remove.type = "button";
            remove.textContent = "Remove";
            remove.addEventListener("click", () => {
                birthdays.splice(person.index, 1);
                writeStore(LIST_KEY, birthdays);
                renderBirthdays();
            });

            item.append(text, remove);
            list.append(item);
        });
}

document.getElementById("addPersonBtn").addEventListener("click", () => {
    const name = nameInput.value.trim();
    const date = parseDate(personDob.value);

    clearError("personError");

    if (!name || !date || date.getFullYear() < 1900 || date > getToday()) {
        showError("personError", "Enter a name and a valid date of birth.");
        return;
    }

    birthdays.push({ name, dob: personDob.value });
    writeStore(LIST_KEY, birthdays);

    nameInput.value = "";
    personDob.value = "";
    renderBirthdays();
});

renderBirthdays();
