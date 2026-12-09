const form = document.querySelector("#basvuru");
const ileti = document.querySelector("#basvuru-ileti");

if (form && ileti) {
  form.addEventListener("submit", (olay) => {
    olay.preventDefault();
    ileti.textContent = "Başvurunuz alındı.";
    form.reset();
  });
}
