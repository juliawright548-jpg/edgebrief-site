const q=new URLSearchParams(location.search),plan=q.get('plan')||'',sub=q.get('sub')||'';
document.getElementById('mail').href='mailto:edgebrief.team@gmail.com?subject='+encodeURIComponent('New subscription: '+plan+(sub?' ('+sub+')':''))+'&body='+encodeURIComponent('Company website:\nCompetitors to watch:\nWho should receive the brief (emails):\n');
