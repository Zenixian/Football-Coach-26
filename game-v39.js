let dashboardV39Base=dashboard;dashboard=function(){let html=dashboardV39Base();html=html.replace(/<section class="card narrow"><h3>CLUBSTATUS<\/h3>[\s\S]*?<\/section>/,'');html=html.replace('<section class="card wide"><div class="section-head"><h2>Laatste 3 wedstrijden</h2>','<section class="card full"><div class="section-head"><h2>Laatste 3 wedstrijden</h2>');return html}
render();
