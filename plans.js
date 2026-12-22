{
const watch=[["Pricing changes","New prices, tiers, discounts and packaging."],["New products and features","Launches from changelogs, blogs and release notes."],["Promotions","Sales, trials, coupons and limited-time offers."],["Website changes","Messaging, positioning and comparison pages."],["Review trends","Rating shifts and recurring complaints on review sites."],["Expansion","Hiring, new markets, funding and partnerships."],["Advertising","New ads in public ad libraries."],["Opportunities","Gaps your competitors leave open."]];
document.getElementById('watch').innerHTML=watch.map(([a,b])=>`<div><b>${a}</b><span class="mute">${b}</span></div>`).join('');
// Pricing test: variant A ($99/$199/$299) vs B ($129/$249/$299), chosen by ?v=b on the live site
const b=new URLSearchParams(location.search).get('v')==='b';
// No online checkout: the customer emails their plan and competitors, and we reply before anything is charged.
const checkout=(n,p)=>'mailto:edgebrief.team@gmail.com?subject='+encodeURIComponent(`Interested in the ${n} plan ($${p}/mo)${b?' [b]':''}`)+'&body='+encodeURIComponent(`Company website:\nCompetitors to watch:\n`);
const plans=[
 ["Watch",b?129:99,["Up to 5 competitors","Weekly brief","Sources, timestamps and confidence on every item"],"watch"],
 ["Brief",b?249:199,["Up to 10 competitors","Weekly brief plus same-day urgent alerts","Recommended responses for each move","Ad library and review trend tracking"],"brief"],
 ["Analyst",299,["Up to 20 competitors","Everything in Brief","Monthly positioning memo","Battlecard updates for your sales team"],"analyst"]];
document.getElementById('plans').innerHTML=plans.map(([n,p,f,id],i)=>`<div class="p${i==1?' hi':''}"><b>${n}</b><span class="big">$${p}</span><span class="note">per month</span><ul>${f.map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn" style="text-align:center" href="${checkout(n,p)}">Email us to start</a><a class="note" style="display:block;margin-top:4px" href="#sample">or get a free sample first</a></div>`).join('');
}
