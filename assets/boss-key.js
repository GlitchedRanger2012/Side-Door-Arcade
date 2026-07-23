// Boss key: instantly disguises the page as a boring spreadsheet.
// Press again (or Escape) to bring the arcade back.
(function () {
  function buildDisguise() {
    var wrap = document.createElement('div');
    wrap.className = 'disguise';
    wrap.id = 'disguise';
    wrap.innerHTML =
      '<div class="disguise-bar">' +
        '<span>Q3_Budget_Review.xlsx &nbsp;<b>&#10003; Saved</b></span>' +
        '<span>Shared with 4 people</span>' +
      '</div>' +
      '<div class="disguise-sheet">' +
        '<table>' +
          '<tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr>' +
          '<tr><td>1</td><td>Department</td><td>Q1</td><td>Q2</td><td>Q3 (proj.)</td></tr>' +
          '<tr><td>2</td><td>Operations</td><td>12,400</td><td>13,150</td><td>13,900</td></tr>' +
          '<tr><td>3</td><td>Logistics</td><td>9,220</td><td>9,860</td><td>10,300</td></tr>' +
          '<tr><td>4</td><td>Facilities</td><td>4,010</td><td>4,225</td><td>4,400</td></tr>' +
          '<tr><td>5</td><td>Misc.</td><td>1,150</td><td>1,090</td><td>1,225</td></tr>' +
          '<tr><td>6</td><td><b>Total</b></td><td>26,780</td><td>28,325</td><td>29,825</td></tr>' +
        '</table>' +
      '</div>' +
      '<div class="disguise-hint">Press Esc to close</div>';
    document.body.appendChild(wrap);
    return wrap;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var overlay = buildDisguise();
    var buttons = document.querySelectorAll('[data-boss-key]');

    function toggle() {
      overlay.classList.toggle('active');
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', toggle);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('active')) {
        overlay.classList.remove('active');
      }
    });
  });
})();
