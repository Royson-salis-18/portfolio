// Card navigation handled by HTML onclick attributes

// Skills carousel infinite scroll
window.addEventListener('DOMContentLoaded', () => {
  const track = document.querySelector('.carousel-track');
  if (track) {
    // Duplicate icons for seamless loop
    track.innerHTML += track.innerHTML;
  }

  // Navbar page transition animation
  const navLinks = document.querySelectorAll('.nav-links a');
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href && !href.startsWith('#')) {
        e.preventDefault();
        document.body.classList.add('fade-out');
        setTimeout(() => {
          window.location.href = href;
        }, 400);
      }
    });
  });

  // Animated intro text (typing effect)
  const animatedText = document.querySelector('.animated-text');
  if (animatedText) {
    const text = animatedText.textContent;
    animatedText.textContent = '';
    let i = 0;
    function type() {
      if (i < text.length) {
        animatedText.textContent += text.charAt(i);
        i++;
        setTimeout(type, 50);
      }
    }
    type();
  }
});

// Fade-out animation for page transitions
const style = document.createElement('style');
style.innerHTML = `
  .fade-out { animation: fadeOut 0.4s forwards; }
  @keyframes fadeOut {
    to { opacity: 0; transform: translateY(30px); }
  }
`;
document.head.appendChild(style);

// Seamless infinite carousel for each row
// (No JS duplication needed, handled in HTML) 