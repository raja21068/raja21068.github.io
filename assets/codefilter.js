(function(){var b=[].slice.call(document.querySelectorAll('.cd-filter button')),c=[].slice.call(document.querySelectorAll('.cd-card'));if(!b.length)return;
function set(f){b.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.f===f?'true':'false')});c.forEach(function(n){n.hidden=!(f==='all'||n.dataset.cat===f)})}
b.forEach(function(x){x.addEventListener('click',function(){set(x.dataset.f)})});})();
