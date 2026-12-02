(function () {
  "use strict";

  // 0) Galería tipo feed: se arma sola con 41 fotos numeradas.
  // Nombre esperado: assets/img/backstage/backstage-01.jpg ... backstage-41.jpg
  // Si una foto no existe en .jpg, prueba .png; si tampoco, el tile se oculta.
  var BACKSTAGE_COUNT = 41;
  var gallery = document.getElementById("gallery");
  if (gallery) {
    for (var n = 1; n <= BACKSTAGE_COUNT; n++) {
      (function (num) {
        var id = (num < 10 ? "0" : "") + num;
        var base = "assets/img/backstage/backstage-" + id;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gallery__item reveal";
        btn.setAttribute("data-full", base + ".jpg");
        btn.setAttribute("data-caption", "Backstage · " + id);
        var img = document.createElement("img");
        img.alt = "Foto de backstage " + id;
        img.loading = "lazy";
        img.onerror = function () {
          if (img.src.indexOf(".jpg") !== -1) {
            img.src = base + ".png";
            btn.setAttribute("data-full", base + ".png");
          } else {
            btn.remove();
          }
        };
        img.src = base + ".jpg";
        btn.appendChild(img);
        gallery.appendChild(btn);
      })(n);
    }
  }

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1) Entrada del hero: aparece el contenido y dispara el glitch del título
  window.addEventListener("load", function () {
    var intro = document.querySelectorAll(".reveal-intro");
    intro.forEach(function (el, i) {
      setTimeout(function () { el.classList.add("is-in"); }, reduceMotion ? 0 : 150 + i * 120);
    });
    var title = document.querySelector(".hero__title");
    if (title && !reduceMotion) {
      setTimeout(function () { title.classList.add("is-glitching"); }, 900);
    }
  });

  // 2) Scroll reveal para secciones, tarjetas y galería
  var revealEls = document.querySelectorAll(".reveal, .section");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el, i) {
      // Escalonado simple dentro de cada grupo
      el.style.transitionDelay = (i % 5) * 0.08 + "s";
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // 3) Paralaje suave del fondo del hero
  var bg = document.querySelector("[data-parallax]");
  if (bg && !reduceMotion) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight);
        bg.style.transform = "translate3d(0," + (y * 0.25) + "px,0) scale(1.05)";
        ticking = false;
      });
    }, { passive: true });
  }

  // 4) Reproductor de YouTube: carga el iframe solo al hacer clic
  var player = document.getElementById("player");
  if (player) {
    var videoId = player.getAttribute("data-youtube-id");
    var poster = player.querySelector(".player__poster");
    var hasRealId = videoId && videoId.indexOf("PENDIENTE") === -1;
    // Miniatura: la de YouTube del propio video (se activa al poner el ID real)
    if (hasRealId && poster) {
      poster.style.backgroundImage = "linear-gradient(to top, rgba(11,12,14,0.8), rgba(11,12,14,0.2)), url('https://img.youtube.com/vi/" + encodeURIComponent(videoId) + "/maxresdefault.jpg')";
      poster.style.backgroundSize = "cover";
      poster.style.backgroundPosition = "center";
    }
    if (poster) {
      poster.addEventListener("click", function () {
        if (!hasRealId) {
          poster.querySelector(".player__label").textContent = "Falta cargar el link de YouTube";
          return;
        }
        var iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0";
        iframe.title = "Red de mentiras";
        iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        player.innerHTML = "";
        player.appendChild(iframe);
      });
    }
  }

  // 5) Lightbox de la galería de backstage
  var dialog = document.getElementById("lightbox");
  var dImg = document.getElementById("lightbox-img");
  var dCap = document.getElementById("lightbox-caption");
  var closeBtn = dialog ? dialog.querySelector(".lightbox__close") : null;

  if (dialog && dImg && typeof dialog.showModal === "function") {
    document.querySelectorAll(".gallery__item").forEach(function (item) {
      item.addEventListener("click", function () {
        dImg.src = item.getAttribute("data-full");
        dImg.alt = item.querySelector("img").alt;
        dCap.textContent = item.getAttribute("data-caption") || "";
        dialog.showModal();
      });
    });
    if (closeBtn) closeBtn.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) {
      // Cierra al tocar el fondo oscuro
      if (e.target === dialog) dialog.close();
    });
  }
    // 6) Transición de la portada al hacer scroll
  var heroContent = document.querySelector(".hero__content");
  if (heroContent && !reduceMotion) {
    window.addEventListener("scroll", function () {
      var p = Math.min(window.scrollY / (window.innerHeight * 0.6), 1);
      heroContent.style.opacity = String(1 - p);
      heroContent.style.transform = "translateY(" + (p * -60) + "px)";
    }, { passive: true });
  }
})();
