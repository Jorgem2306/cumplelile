document.addEventListener('DOMContentLoaded', () => {
    const music = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-btn');
    const musicLabel = document.getElementById('music-label');
    const musicIconOn = document.getElementById('music-icon-on');
    const musicIconOff = document.getElementById('music-icon-off');

    const cardStage = document.getElementById('card-stage');
    const birthdayCard = document.getElementById('birthday-card');
    const continueBtn = document.getElementById('continue-btn');
    const cardInterior = document.getElementById('card-interior');
    const closeCardBtn = document.getElementById('close-card-btn');

    const cakeTrigger = document.getElementById('cake-trigger');
    const cakeHint = document.getElementById('cake-hint');
    const wishMsg = document.getElementById('wish-msg');
    const relightBtn = document.getElementById('relight-btn');

    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const modalText = document.getElementById('modal-text');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalCloseX = document.getElementById('modal-close-x');

    const envelopeButtons = document.querySelectorAll('.envelope-btn');
    const videos = document.querySelectorAll('.memory-video');
    const revealItems = document.querySelectorAll('.reveal-item');

    const confettiColors = ['#5c2344', '#b5496a', '#c89d54', '#f2d7a4', '#fffaf6'];

    let isCoverOpen = false;
    let isCardOpen = false;
    let isTransitioning = false;
    let candlesBlown = false;
    let musicAvailable = false;
    let revealObserver = null;
    let modalCloseTimer = null;

    function launchConfetti(options) {
        if (typeof confetti === 'function') {
            confetti({
                colors: confettiColors,
                ...options
            });
        }
    }

    function updateMusicUI(isPlaying) {
        if (isPlaying) {
            musicLabel.textContent = 'Pausar música';
            musicIconOn.classList.remove('hidden');
            musicIconOff.classList.add('hidden');
        } else {
            musicLabel.textContent = 'Reproducir música';
            musicIconOn.classList.add('hidden');
            musicIconOff.classList.remove('hidden');
        }
    }

    function startBackgroundMusic() {
        if (!music) return;
        music.play().then(() => {
            musicAvailable = true;
            musicBtn.classList.remove('hidden');
            updateMusicUI(true);
        }).catch(() => {
            // Si aún no existe cancion.mp3 o el navegador bloquea el audio, no rompe la experiencia.
        });
    }

    function setupScrollReveals() {
        if (revealObserver) {
            revealObserver.disconnect();
        }

        revealItems.forEach((item) => {
            item.classList.remove('is-revealed');
            item.style.transitionDelay = '0ms';
        });

        if (!('IntersectionObserver' in window)) {
            revealItems.forEach((item, index) => {
                item.style.transitionDelay = `${index * 260}ms`;
                item.classList.add('is-revealed');
            });
            return;
        }

        let batchIndex = 0;
        let batchResetTimer = null;

        revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                const delay = batchIndex * 280;
                batchIndex++;
                entry.target.style.transitionDelay = `${delay}ms`;
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);

                clearTimeout(batchResetTimer);
                batchResetTimer = setTimeout(() => {
                    batchIndex = 0;
                }, 150);
            });
        }, {
            threshold: 0.14,
            rootMargin: '0px 0px -40px 0px'
        });

        revealItems.forEach((item) => {
            revealObserver.observe(item);
        });
    }

    function openCover() {
        if (isCoverOpen || isCardOpen || isTransitioning) return;
        isTransitioning = true;

        startBackgroundMusic();
        birthdayCard.classList.add('is-opening');

        setTimeout(() => {
            launchConfetti({
                particleCount: 95,
                spread: 75,
                origin: { y: 0.55 }
            });
        }, 1150);

        setTimeout(() => {
            birthdayCard.classList.add('is-ready');
            birthdayCard.setAttribute('aria-label', 'Continuar a tu sorpresa');
            isCoverOpen = true;
            isTransitioning = false;
        }, 2050);
    }

    function enterInterior() {
        if (!isCoverOpen || isCardOpen || isTransitioning) return;
        isTransitioning = true;

        cardStage.classList.add('fade-out');

        setTimeout(() => {
            cardStage.classList.add('hidden');
            cardInterior.classList.remove('hidden', 'is-closing');
            cardInterior.setAttribute('aria-hidden', 'false');

            requestAnimationFrame(() => {
                cardInterior.classList.add('is-visible');
                setupScrollReveals();
            });

            window.scrollTo({ top: 0, behavior: 'instant' });
            isCardOpen = true;
            isTransitioning = false;
        }, 950);
    }

    function handleCardAction() {
        if (!isCoverOpen) {
            openCover();
        } else if (!isCardOpen) {
            enterInterior();
        }
    }

    function closeCard() {
        if (!isCardOpen || isTransitioning) return;
        isTransitioning = true;

        videos.forEach((video) => {
            if (!video.paused) {
                video.pause();
            }
        });

        cardInterior.classList.add('is-closing');
        cardInterior.classList.remove('is-visible');

        setTimeout(() => {
            if (revealObserver) {
                revealObserver.disconnect();
            }

            cardInterior.classList.add('hidden');
            cardInterior.classList.remove('is-closing');
            cardInterior.setAttribute('aria-hidden', 'true');

            revealItems.forEach((item) => {
                item.classList.remove('is-revealed');
                item.style.transitionDelay = '0ms';
            });

            birthdayCard.classList.remove('is-ready');
            birthdayCard.setAttribute('aria-label', 'Abrir tarjeta de cumpleaños');

            cardStage.classList.add('fade-out');
            cardStage.classList.remove('hidden');

            window.scrollTo({ top: 0, behavior: 'instant' });

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    cardStage.classList.remove('fade-out');
                });
            });

            setTimeout(() => {
                birthdayCard.classList.remove('is-opening');
                isCoverOpen = false;
                isCardOpen = false;
                isTransitioning = false;
            }, 350);
        }, 850);
    }

    // Inicializar botón de música oculto hasta que la tarjeta se abra
    musicBtn.classList.add('hidden');

    birthdayCard.addEventListener('click', handleCardAction);
    birthdayCard.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleCardAction();
        }
    });

    if (continueBtn) {
        continueBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            enterInterior();
        });
    }

    closeCardBtn.addEventListener('click', closeCard);

    musicBtn.addEventListener('click', () => {
        if (!musicAvailable && music.readyState === 0) return;

        if (music.paused) {
            music.play().then(() => updateMusicUI(true)).catch(() => {});
        } else {
            music.pause();
            updateMusicUI(false);
        }
    });

    // Interacción del pastel y velas
    function blowCandles() {
        if (candlesBlown) return;
        candlesBlown = true;

        cakeTrigger.classList.add('is-blown');
        cakeHint.classList.add('hidden');
        wishMsg.classList.remove('hidden');
        relightBtn.classList.remove('hidden');

        launchConfetti({
            particleCount: 130,
            spread: 85,
            origin: { y: 0.5 }
        });

        setTimeout(() => {
            launchConfetti({ particleCount: 75, angle: 60, spread: 60, origin: { x: 0 } });
            launchConfetti({ particleCount: 75, angle: 120, spread: 60, origin: { x: 1 } });
        }, 280);
    }

    function relightCandles() {
        candlesBlown = false;
        cakeTrigger.classList.remove('is-blown');
        cakeHint.classList.remove('hidden');
        wishMsg.classList.add('hidden');
        relightBtn.classList.add('hidden');
    }

    cakeTrigger.addEventListener('click', blowCandles);
    cakeTrigger.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            blowCandles();
        }
    });
    relightBtn.addEventListener('click', relightCandles);

    // Control de videos y fallback si aún no se agregan los archivos mp4
    videos.forEach((video) => {
        const box = video.closest('.video-box');
        const fallback = box ? box.querySelector('.video-fallback') : null;
        const source = video.querySelector('source');

        if (source && fallback) {
            source.addEventListener('error', () => {
                fallback.classList.remove('hidden');
            });
            video.addEventListener('loadedmetadata', () => {
                fallback.classList.add('hidden');
            });
        }

        video.addEventListener('play', () => {
            // Pausar el otro video si estaba sonando
            videos.forEach((otherVideo) => {
                if (otherVideo !== video && !otherVideo.paused) {
                    otherVideo.pause();
                }
            });

            // Pausar la música de fondo para que no se mezcle con el video
            if (music && !music.paused) {
                music.pause();
                updateMusicUI(false);
            }
        });
    });

    // Sobres secretos y modal con transición suave
    function openModal(title, message) {
        clearTimeout(modalCloseTimer);
        modalTitle.textContent = title;
        modalText.textContent = message;
        modal.classList.remove('hidden');

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modal.classList.add('is-open');
            });
        });
    }

    function closeModal() {
        modal.classList.remove('is-open');
        clearTimeout(modalCloseTimer);
        modalCloseTimer = setTimeout(() => {
            if (!modal.classList.contains('is-open')) {
                modal.classList.add('hidden');
            }
        }, 560);
    }

    envelopeButtons.forEach((button) => {
        button.addEventListener('click', () => {
            button.classList.add('is-opened');
            openModal(button.dataset.title, button.dataset.message);
        });
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modalCloseX.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });
});
