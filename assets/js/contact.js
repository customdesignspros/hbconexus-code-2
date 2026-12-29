const contactForm = document.getElementById('contact-form');
const category = document.getElementById('category');
const notice = document.querySelector('.draft-notice span');
const initialNotice = notice.textContent;

if (new URLSearchParams(location.search).get('inquiry') === 'demo') {
    category.value = 'Demo Requests';
}

document.querySelectorAll('[data-category]').forEach(link => {
    link.addEventListener('click', () => {
        category.value = link.dataset.category;
        notice.textContent = initialNotice;
        contactForm.elements.firstName.focus({ preventScroll: true });
    });
});

contactForm.addEventListener('input', () => {
    notice.textContent = initialNotice;
});

// The visitor reviews and sends the message in their own email app.
contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(contactForm);
    const message = [
        'Name: ' + fields.get('firstName').trim() + ' ' + fields.get('lastName').trim(),
        'Email: ' + fields.get('email'),
        'Organization: ' + fields.get('organization').trim(),
        '',
        fields.get('message').trim()
    ].join('\r\n');
    const subject = encodeURIComponent('HB Conexus - ' + category.value);
    notice.textContent = 'Please send the draft in your email app. If it didn’t open, check your default email settings.';
    window.location.href = contactForm.action + '?subject=' + subject + '&body=' + encodeURIComponent(message);
});
