(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', V = [['Lorient', 196, 140], ['Ploemeur', 122, 158], ['Lanester', 236, 112], ['Larmor-Plage', 142, 214], ['Quéven', 134, 84], ['Hennebont', 292, 62]], $ = function (s) { return document.querySelector(s); };
  V.forEach(function (v, i) {
    var b = document.createElement('button'), g = document.createElementNS(NS, 'g'), c = document.createElementNS(NS, 'circle'), t = document.createElementNS(NS, 'text');
    b.type = 'button'; b.textContent = v[0]; b.setAttribute('aria-pressed', 'false'); c.setAttribute('cx', v[1]); c.setAttribute('cy', v[2]); c.setAttribute('r', 6); t.setAttribute('x', v[1]); t.setAttribute('y', v[2] - 13); t.setAttribute('text-anchor', 'middle'); t.textContent = v[0]; g.append(c, t); $('#points').append(g); $('#villes').append(b);
    b.addEventListener('click', function () { [].forEach.call($('#villes').children, function (x, k) { x.setAttribute('aria-pressed', String(k === i)); $('#points').children[k].setAttribute('class', k === i ? 'on' : ''); }); $('#points').children[i].querySelector('circle').setAttribute('r', 9); $('#rep').textContent = 'Oui, on se déplace à ' + v[0] + '.'; });
  });
  $('#form').addEventListener('submit', function (e) { e.preventDefault(); $('#ok').hidden = false; });
})();
