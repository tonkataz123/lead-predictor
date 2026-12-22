// Short way to find an element by its id
const get = id => document.getElementById(id);

// Shows the slider values as percentages
function showRates() {
  get('lead-rate-text').textContent = Number(get('lead-rate').value).toFixed(2) + '%';
  get('prospect-rate-text').textContent = Number(get('prospect-rate').value).toFixed(2) + '%';
}

// Runs on every change in the form
function update() {
  showRates();
}

document.querySelectorAll('input, select').forEach(field => {
  field.addEventListener('input', update);
});

update();
