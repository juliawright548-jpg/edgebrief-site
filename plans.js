// Pricing test. index.html holds variant A ($99/$199/$299), so prices show without scripts.
// ?v=b switches the page to variant B ($129/$249/$299) and marks the plan emails with [b].
if (new URLSearchParams(location.search).get('v') === 'b') {
  const prices = ['$129', '$249', '$299'];
  document.getElementById('from').textContent = prices[0];
  document.querySelectorAll('#plans .p').forEach((plan, i) => {
    const price = plan.querySelector('.big'), button = plan.querySelector('a.btn');
    button.href = button.getAttribute('href').replace(encodeURIComponent(`${price.textContent}/mo)`), () => encodeURIComponent(`${prices[i]}/mo) [b]`));
    price.textContent = prices[i];
  });
}
