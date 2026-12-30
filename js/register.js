/* Registration page: checks the form and fills in the crew pass. */

document.title = `Register a crew | ${EVENT.name}`;
$("#passDate").textContent = dateText;

const form = $("#crewForm");
const live = Boolean(EVENT.registrationEndpoint);
if (!live) {
  $("#formNote").textContent = "Registration isn't open yet. You can still try the form and preview your crew pass.";
  $("#crewSubmit").textContent = "Preview crew pass";
}

form.addEventListener("input", () => {
  $("#passCrew").textContent = form.crewName.value.trim() || "Your crew";
  $("#passLeader").textContent = form.leader.value.trim() || "Not set";
  $("#passSize").textContent = form.size.value;
  $("#passStamp").hidden = true;
  $("#formStatus").textContent = "";
});

const messages = {
  crewName: "Enter a crew name.",
  leader: "Enter the crew leader's name.",
  email: "Enter an email like name@example.com."
};

function checkField(input) {
  const ok = input.value.trim() !== "" && input.checkValidity();
  $(`#${input.id}-error`).textContent = ok ? "" : messages[input.id];
  input.setAttribute("aria-invalid", !ok);
  input.setAttribute("aria-describedby", `${input.id}-error`);
  return ok;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const invalid = [form.crewName, form.leader, form.email].filter((input) => !checkField(input));
  if (invalid.length) return invalid[0].focus();

  const status = $("#formStatus");
  const stamp = $("#passStamp");
  if (!live) {
    stamp.textContent = "Preview";
    stamp.hidden = false;
    status.textContent = "This is a preview. Your crew has not been registered.";
    return;
  }

  const button = $("#crewSubmit");
  button.disabled = true;
  status.textContent = "Registering your crew...";
  try {
    const response = await fetch(EVENT.registrationEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if (!response.ok) throw new Error(response.status);
    stamp.textContent = "Registered";
    stamp.hidden = false;
    status.textContent = "Your crew is registered.";
  } catch {
    status.textContent = "Your crew was not registered. Check your connection and try again.";
  } finally {
    button.disabled = false;
  }
});
