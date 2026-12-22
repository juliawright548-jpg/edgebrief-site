{
const watch=[["Pricing changes","New prices, tiers, discounts and packaging."],["New products and features","Launches from changelogs, blogs and release notes."],["Promotions","Sales, trials, coupons and limited-time offers."],["Website changes","Messaging, positioning and comparison pages."],["Review trends","Rating shifts and recurring complaints on review sites."],["Expansion","Hiring, new markets, funding and partnerships."],["Advertising","New ads in public ad libraries."],["Opportunities","Gaps your competitors leave open."]];
document.getElementById('watch').innerHTML=watch.map(([a,b])=>`<div><b>${a}</b><span class="mute">${b}</span></div>`).join('');
// Pricing test: variant A ($99/$199/$299) vs B ($129/$249/$299), chosen by ?v=b on the live site
const b=new URLSearchParams(location.search).get('v')==='b';
// Checkout: the customer emails their plan + competitors; we reply with a PayPal invoice (card or PayPal, no account needed) and bill monthly by invoice.
const checkout=(n,p)=>'mailto:edgebrief.team@gmail.com?subject='+encodeURIComponent(`Start ${n} plan ($${p}/mo)${b?' [b]':''}`)+'&body='+encodeURIComponent(`Company website:\nCompetitors to watch:\nBilling name and email for the PayPal invoice:\n`);
const plans=[
 ["Watch",b?129:99,["Up to 5 competitors","Weekly brief","Sources, timestamps and confidence on every item"],"watch"],
 ["Brief",b?249:199,["Up to 10 competitors","Weekly brief plus same-day urgent alerts","Recommended responses for each move","Ad library and review trend tracking"],"brief"],
 ["Analyst",299,["Up to 20 competitors","Everything in Brief","Monthly positioning memo","Battlecard updates for your sales team"],"analyst"]];
const planIds={watch:b?"P-7FY41859AP928830FNMTN6JQ":"P-11Y8792786538301ANMTN6JI",brief:b?"P-141807553P200690KNMTN6JY":"P-2V965207SU0607705NMTN6JQ",analyst:"P-09062332B1719634YNMTN6JQ"};
document.getElementById('plans').innerHTML=plans.map(([n,p,f,id],i)=>`<div class="p${i==1?' hi':''}"><b>${n}</b><span class="big">$${p}</span><span class="note">per month</span><ul>${f.map(x=>`<li>${x}</li>`).join('')}</ul><div class="pp" id="pp-${id}" style="min-height:45px;margin-top:6px"></div><a class="note" style="display:block;margin-top:8px" href="${checkout(n,p)}">Prefer an invoice? Email us</a><a class="note" style="display:block;margin-top:4px" href="#sample">or get a free sample first</a></div>`).join('');
// PayPal subscription buttons (card or PayPal). Client ID is public by design.
const sdk=document.createElement('script');
sdk.src="https://www.paypal.com/sdk/js?client-id=BAA9h_eb8HWua-iQQOHeMOTKc5Q9unK_irgybx8VsH7QWNAcTGrbTmUCZbkoysbcdm4V60loF41TMEpjPY&vault=true&intent=subscription&currency=USD";
sdk.onload=()=>plans.forEach(([n,p,f,id])=>paypal.Buttons({style:{shape:'rect',label:'subscribe',height:40},
 createSubscription:(d,a)=>a.subscription.create({plan_id:planIds[id]}),
 onApprove:d=>{location.href='thanks.html?plan='+encodeURIComponent(n)+'&sub='+encodeURIComponent(d.subscriptionID)}}).render('#pp-'+id));
document.head.appendChild(sdk);
}
