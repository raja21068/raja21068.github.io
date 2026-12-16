(function(){var c=[].slice.call(document.querySelectorAll('.hchip'));c.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)c.forEach(function(o){if(o!==d)o.open=false})})});
document.addEventListener('keydown',function(e){if(e.key==='Escape')c.forEach(function(o){o.open=false})})})();
