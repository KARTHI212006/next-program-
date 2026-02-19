import React, { useState } from 'react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.message) {
      alert('Thank you for your message! We will get back to you soon.');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } else {
      alert('Please fill in all required fields.');
    }
  };

  return (
    <div style={{ paddingTop: '100px' }}>
      <div className="container" style={{ padding: '2rem', maxWidth: '800px' }}>
        <h1 style={{ marginBottom: '2rem' }}>Contact Us</h1>

        <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          {/* Contact Info */}
          <div>
            <div style={{
              background: 'var(--bg-secondary)',
              borderRadius: '12px',
              border: '1px solid var(--glass-border)',
              padding: '2rem'
            }}>
              <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>Get In Touch</h2>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {/* Email */}
                <div>
                  <h3 style={{ marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>📧 Email</h3>
                  <a href="mailto:support@gamingvault.com" style={{
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                    transition: 'color 0.2s'
                  }}
                  onMouseEnter={e => e.target.style.color = 'var(--accent-primary)'}
                  onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
                  >
                    support@gamingvault.com
                  </a>
                </div>

                {/* Phone */}
                <div>
                  <h3 style={{ marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>📞 Phone</h3>
                  <a href="tel:+1234567890" style={{
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                    transition: 'color 0.2s'
                  }}
                  onMouseEnter={e => e.target.style.color = 'var(--accent-primary)'}
                  onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
                  >
                    +1 (234) 567-890
                  </a>
                </div>

                {/* Address */}
                <div>
                  <h3 style={{ marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>📍 Address</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    123 Gaming Street<br />
                    San Francisco, CA 94107<br />
                    United States
                  </p>
                </div>

                {/* Hours */}
                <div>
                  <h3 style={{ marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>🕐 Hours</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    Monday - Friday: 9am - 6pm<br />
                    Saturday - Sunday: 10am - 5pm<br />
                    24/7 Email Support
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <form
              onSubmit={handleSubmit}
              style={{
                background: 'var(--bg-secondary)',
                borderRadius: '12px',
                border: '1px solid var(--glass-border)',
                padding: '2rem',
                display: 'grid',
                gap: '1.5rem'
              }}
            >
              <h2 style={{ marginBottom: '1rem', color: 'var(--accent-primary)' }}>Send a Message</h2>

              {submitted && (
                <div style={{
                  background: 'rgba(0, 240, 255, 0.1)',
                  border: '1px solid var(--accent-primary)',
                  borderRadius: '6px',
                  padding: '1rem',
                  color: 'var(--accent-primary)',
                  textAlign: 'center'
                }}>
                  ✓ Message sent successfully!
                </div>
              )}

              {/* Name */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    fontFamily: 'inherit',
                    outline: 'none',
                    transition: 'border-color 0.3s'
                  }}
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Your email"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    fontFamily: 'inherit',
                    outline: 'none',
                    transition: 'border-color 0.3s'
                  }}
                  required
                />
              </div>

              {/* Subject */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Message subject"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    fontFamily: 'inherit',
                    outline: 'none',
                    transition: 'border-color 0.3s'
                  }}
                />
              </div>

              {/* Message */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Message *
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Your message..."
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    fontFamily: 'inherit',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    minHeight: '120px',
                    resize: 'vertical'
                  }}
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                style={{
                  padding: '0.75rem',
                  background: 'var(--gradient-main)',
                  border: 'none',
                  color: 'white',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '1rem',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={e => e.target.style.transform = 'scale(1.02)'}
                onMouseLeave={e => e.target.style.transform = 'scale(1)'}
              >
                Send Message
              </button>
            </form>
          </div>
        </div>

        {/* FAQ */}
        <div style={{
          marginTop: '3rem',
          background: 'var(--bg-secondary)',
          borderRadius: '12px',
          border: '1px solid var(--glass-border)',
          padding: '2rem'
        }}>
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>Frequently Asked Questions</h2>

          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {[
              { q: 'How do I reset my password?', a: 'Go to Settings and click "Change Password". Follow the prompts to reset your password.' },
              { q: 'Can I return a game?', a: 'Yes, if purchased within 14 days and played for less than 2 hours, you can request a refund.' },
              { q: 'Are games region-locked?', a: 'Most games are not region-locked, but some titles may have regional restrictions.' },
              { q: 'How do I report a bug?', a: 'Please send us an email at support@gamingvault.com with details about the issue.' }
            ].map((faq, index) => (
              <div key={index} style={{
                borderBottom: index !== 3 ? '1px solid var(--glass-border)' : 'none',
                paddingBottom: '1.5rem'
              }}>
                <h3 style={{ marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>{faq.q}</h3>
                <p style={{ color: 'var(--text-secondary)' }}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
