// Short way to find an element by its id
const get = id => document.getElementById(id);

// All texts in both languages
const translations = {
  en: {
    language: 'Language',
    currency: 'Currency',
    usd: '$ US Dollar',
    eur: '€ Euro',
    gbp: '£ British Pound',
    start: 'Campaign Start',
    end: 'Campaign End',
    revenue: 'Total Revenue',
    orderValue: 'Avg. Order Value',
    leadRate: 'Lead Response Rate',
    prospectRate: 'Prospect Response Rate',
    prospects: 'Prospects',
    leads: 'Leads',
    customers: 'Customers',
    month: 'Month',
    months: 'Months',
    people: 'people',
    numberError: 'Enter a revenue of 0 or more and an order value above 0.',
    dateError: 'The end date must be after the start date.',
    lengthError: 'The campaign can be up to 5 years long.'
  },
  bg: {
    language: 'Език',
    currency: 'Валута',
    usd: '$ Щатски долар',
    eur: '€ Евро',
    gbp: '£ Британска лира',
    start: 'Начало на кампанията',
    end: 'Край на кампанията',
    revenue: 'Общ оборот',
    orderValue: 'Средна стойност на поръчката',
    leadRate: 'Процент на отговорите от потенциални клиенти',
    prospectRate: 'Процент на отговорите от контакти',
    prospects: 'Контакти',
    leads: 'Потенциални клиенти',
    customers: 'Клиенти',
    month: 'Месец',
    months: 'Месеци',
    people: 'души',
    numberError: 'Въведете оборот от поне 0 и стойност на поръчката над 0.',
    dateError: 'Крайната дата трябва да е след началната.',
    lengthError: 'Кампанията може да продължи най-много 5 години.'
  }
};

// Returns a text in the selected language
function t(key) {
  return translations[get('language').value][key];
}

function updateLanguage() {
  document.documentElement.lang = get('language').value;
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });
}

function updateCurrency() {
  document.querySelectorAll('.symbol').forEach(element => {
    element.textContent = get('currency').value;
  });
}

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
    return t('numberError');
  }
  if (!start || !end || end <= start) {
    return t('dateError');
  }
  if (countMonths(start, end) > 60) {
    return t('lengthError');
  }
  return '';
}

function showCard(id, number, percent) {
  get(id).textContent = number;
  get(id + '-percent').textContent = Number(percent.toFixed(2)) + '%';
  get(id + '-bar').style.width = percent + '%';
}

// Creates one group of bars for the chart
function createBars(color, thickness, order) {
  return {
    data: [],
    backgroundColor: color,
    grouped: false,            // draw the bars on top of each other
    barPercentage: thickness,
    categoryPercentage: 1,
    order: order               // a bigger number is drawn further back
  };
}

const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text');

const chart = new Chart(get('chart'), {
  type: 'bar',
  data: {
    labels: [],
    datasets: [
      createBars('#66717f', 0.9, 3),
      createBars('#818b9e', 0.8, 2),
      createBars('#b8bfce', 0.66, 1)
    ]
  },
  options: {
    indexAxis: 'y',            // horizontal bars
    maintainAspectRatio: false,
    interaction: { mode: 'index', axis: 'y', intersect: false },
    scales: {
      x: {
        ticks: { color: textColor, precision: 0, maxRotation: 0, callback: value => value + ' ' + t('people') },
        grid: { color: 'rgba(113, 128, 150, 0.25)' }
      },
      y: {
        title: { display: true, color: textColor },
        ticks: { color: textColor },
        grid: { color: 'rgba(113, 128, 150, 0.25)' }
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        displayColors: false,
        itemSort: (a, b) => a.datasetIndex - b.datasetIndex,
        callbacks: { title: items => t('month') + ' #' + items[0].label }
      }
    }
  }
});

// Month 3 of 6 shows 3/6 of the total, so the last month shows all of it
function updateChart(result, months) {
  const labels = [];
  for (let month = 1; month <= months; month++) {
    labels.push(month);
  }

  chart.data.labels = labels;
  ['prospects', 'leads', 'customers'].forEach((key, index) => {
    chart.data.datasets[index].label = t(key);
    chart.data.datasets[index].data = labels.map(month => Math.round(result[key] * month / months));
  });
  chart.options.scales.y.title.text = t('months');
  chart.update();
}

// Runs on every change in the form
function update() {
  updateLanguage();
  updateCurrency();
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
  updateChart(result, countMonths(start, end));
}

document.querySelectorAll('input, select').forEach(field => {
  field.addEventListener('input', update);
});

update();
