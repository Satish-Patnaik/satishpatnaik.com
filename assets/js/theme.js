/* Runs before first paint: marks JS as available and applies a theme the visitor chose earlier.
   Kept as a file (not inline) so the Content Security Policy can forbid inline scripts.
   The only thing ever stored is the word "light" or "dark", in this browser, and it is never sent anywhere. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}
})();
