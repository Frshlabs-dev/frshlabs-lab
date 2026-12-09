/* FrshLabs · glove cursor switch (decisions 292-295).
   The cursor itself is pure CSS (a native cursor image, so it moves exactly like the OS pointer).
   This only turns it on for mouse and trackpad users; touch screens keep their normal behaviour. */
(function () {
	if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.documentElement.classList.add('flcur-on');
})();
