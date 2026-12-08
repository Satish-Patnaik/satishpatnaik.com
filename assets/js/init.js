/* Runs before first paint: marks JS as available so the mobile menu and other
   enhancements can style themselves. Kept as a file (not inline) so the
   Content Security Policy can forbid inline scripts. Stores nothing. */
document.documentElement.classList.add('js');
