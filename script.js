// Short way to find an element by its id
const get = id => document.getElementById(id);

// Shows the slider values as percentages
function showRates() {
  get('lead-rate-text').textContent = Number(get('lead-rate').value).toFixed(2) + '%';
  get('prospect-rate-text').textContent = Number(get('prospect-rate').value).toFixed(2) + '%';
}

// The three formulas. Math.ceil rounds up, because people are whole numbers
function calculate(revenue, orderValue, leadRate, prospectRate) {
  const customers = Math.ceil(revenue / orderValue);
  const leads = Math.ceil(customers * 100 / leadRate);
  const prospects = Math.ceil(leads * 100 / prospectRate);
  return { customers, leads, prospects };
}

// Length of the campaign in months of 30 days, at least 1
function countMonths(start, end) {
  const days = (new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24);
  return Math.max(1, Math.round(days / 30));
}

// Returns an error message, or an empty text when everything is correct
function findError(revenue, orderValue, start, end) {
  if (get('revenue').value === '' || revenue < 0 || !(orderValue > 0)) {
    return 'Enter a revenue of 0 or more and an order value above 0.';
  }
  if (!start || !end || end <= start) {
    return 'The end date must be after the start date.';
  }
  if (countMonths(start, end) > 60) {
    return 'The campaign can be up to 5 years long.';
  }
  return '';
}

function showCard(id, number, percent) {
  get(id).textContent = number;
  get(id + '-percent').textContent = Number(percent.toFixed(2)) + '%';
  get(id + '-bar').style.width = percent + '%';
}

// Runs on every change in the form
function update() {
  showRates();

  const revenue = Number(get('revenue').value);
  const orderValue = Number(get('order-value').value);
  const leadRate = Number(get('lead-rate').value);
  const prospectRate = Number(get('prospect-rate').value);
  const start = get('start').value;
  const end = get('end').value;

  // With an error, the last correct results stay on the screen
  const error = findError(revenue, orderValue, start, end);
  get('error').textContent = error;
  if (error) {
    return;
  }

  const result = calculate(revenue, orderValue, leadRate, prospectRate);
  showCard('prospects', result.prospects, 100);
  showCard('leads', result.leads, prospectRate);
  showCard('customers', result.customers, prospectRate * leadRate / 100);
}

document.querySelectorAll('input, select').forEach(field => {
  field.addEventListener('input', update);
});

update();
