/* index.html?s=chameau charge chameau.js ; sans rien, le premier spot. */
document.write('<script src="' + ((/[?&]s=([a-z]+)/.exec(location.search) || [])[1] || 'fuite') + '.js"><\/script>');
